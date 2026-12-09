// src/components/NotificationBell.jsx
// ==================================================
// 🔔 NotificationBell — Header Notification Bell + Unread Count Badge
// ==================================================
// ✅ Visible after login on BOTH Desktop & Mobile (right next to menu button)
// ✅ Staff/Admin: Real-time unread appointments (isRead == false) + Mobile PWA Push
// ✅ Patients/Doctors: Real-time personal notifications subcollection
// ✅ 1-tap Mobile Notification Permission & FCM Web Push Registration
// ==================================================
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, BellRing, Check, Stethoscope, Smartphone, BellOff } from 'lucide-react';
import { db, collection, onSnapshot, query, where, doc, updateDoc } from '../firebase';
import { useAuth } from '../context/AuthContext';
import {
  getNotificationPermission,
  isNotificationSupported,
  registerAdminWebPush,
  showMobileNotification,
} from '../services/pushNotificationService';

const HOSPITAL_ID = 'alafiyah_main';
const HOSPITAL_PATH = `hospitals/${HOSPITAL_ID}`;
const STAFF_ROLES = ['admin', 'sub-admin', 'editor', 'moderator', 'super-admin', 'super_admin'];

const BellCSS = `
.notification-bell-wrapper { position: relative; display: flex; align-items: center; }
.notification-bell-btn {
  width: 44px;
  height: 44px;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  cursor: pointer;
  position: relative;
  color: #1c5fa8;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  flex-shrink: 0;
  padding: 0;
}
.notification-bell-btn:hover { background: #e2e8f0; color: #154a82; }
.notification-bell-btn.has-unread {
  background: #eff6ff;
  border-color: #bfdbfe;
  color: #1c5fa8;
}
.bell-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  background: #dc2626;
  color: #ffffff;
  font-size: 11px;
  font-weight: 800;
  line-height: 16px;
  border-radius: 999px;
  border: 2px solid #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(220, 38, 38, 0.35);
  box-sizing: border-box;
}
.notification-dropdown {
  position: absolute;
  right: 0;
  top: 52px;
  width: 340px;
  max-width: calc(100vw - 24px);
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  box-shadow: 0 14px 36px rgba(15, 23, 42, 0.16);
  z-index: 120;
  overflow: hidden;
  font-family: 'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif;
}
@media (max-width: 640px) {
  .notification-dropdown {
    position: fixed;
    top: 64px;
    right: 12px;
    left: 12px;
    width: auto;
    max-width: 400px;
    margin-left: auto;
  }
}
@media (max-width: 420px) {
  .notification-bell-btn {
    width: 40px;
    height: 40px;
  }
}
.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 14px;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}
.notification-header h4 { margin: 0; font-size: 15px; font-weight: 700; color: #0f172a; }
.notification-header button {
  background: transparent;
  border: none;
  color: #1c5fa8;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  font-family: inherit;
}
.push-enable-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  background: #eff6ff;
  border-bottom: 1px solid #dbeafe;
  font-size: 12.5px;
  color: #1e3a8a;
}
.push-enable-btn {
  background: #1c5fa8;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  font-family: inherit;
}
.push-status-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  font-size: 12px;
  border-bottom: 1px solid #f1f5f9;
}
.push-status-bar.enabled { background: #f0fdf4; color: #166534; }
.push-status-bar.denied { background: #fef2f2; color: #991b1b; }
.notification-list { max-height: 360px; overflow-y: auto; padding: 0; }
.notification-item {
  padding: 12px 14px;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  gap: 10px;
  align-items: center;
  transition: background 0.2s;
}
.notification-item.unread { background: #f0fdf4; border-left: 4px solid #22c55e; }
.notification-item:hover { background: #f8fafc; }
.notification-item:last-child { border-bottom: none; }
.notification-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #eff6ff;
  color: #1c5fa8;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.notification-content { flex: 1; min-width: 0; cursor: pointer; }
.notification-title { font-size: 14px; font-weight: 700; color: #1e293b; margin-bottom: 2px; }
.notification-sub { font-size: 12.5px; color: #475569; }
.notification-datetime { font-size: 11px; color: #94a3b8; margin-top: 3px; }
.empty-notification { padding: 28px 16px; text-align: center; color: #64748b; font-size: 13px; }
.notification-read-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  color: #64748b;
  padding: 6px;
  border-radius: 50%;
  transition: all 0.2s;
  flex-shrink: 0;
}
.notification-read-btn:hover { background: #dcfce7; color: #16a34a; }
`;

const timeAgo = (date) => {
  if (!date || isNaN(date.getTime())) return '';
  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return `${seconds} সেকেন্ড আগে`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} মিনিট আগে`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ঘণ্টা আগে`;
  const days = Math.floor(hours / 24);
  return `${days} দিন আগে`;
};

const parseDate = (ts) => {
  if (!ts) return new Date();
  if (typeof ts === 'object' && ts.seconds) return new Date(ts.seconds * 1000);
  const d = new Date(ts);
  return isNaN(d.getTime()) ? new Date() : d;
};

export default function NotificationBell({ user: propUser, onOpenDashboard }) {
  const { user: authUser } = useAuth();
  const navigate = useNavigate();
  const user = propUser || authUser;

  const isStaff = Boolean(
    user?.uid &&
    user.approved !== false &&
    STAFF_ROLES.includes(user.role)
  );

  const [unreadNotifications, setUnreadNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(true);
  const [pushPermission, setPushPermission] = useState(() => getNotificationPermission());
  const [enablingPush, setEnablingPush] = useState(false);

  const wrapperRef = useRef(null);
  const prevIdsRef = useRef(new Set());
  const isInitialLoadRef = useRef(true);

  // ✅ ১. বাইরে ক্লিক করলে ড্রপডাউন বন্ধ (মোবাইল টাচ-ফ্রেন্ডলি)
  useEffect(() => {
    if (!showDropdown) return;
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [showDropdown]);

  // ✅ ২. অ্যাডমিন/স্টাফ ইতিমধ্যে পারমিশন দিয়ে থাকলে অটোমেটিক FCM Web Push টোকেন সিঙ্ক
  useEffect(() => {
    if (!isStaff || !user?.uid) return;
    if (getNotificationPermission() === 'granted') {
      registerAdminWebPush(user, { requestPermission: false, hospitalId: HOSPITAL_ID }).catch(() => {});
    }
  }, [isStaff, user]);

  // ✅ ৩. রিয়েল-টাইম আনরিড নোটিফিকেশন লিসেনার (Staff: নতুন সিরিয়াল | Patient/Doctor: নিজের নোটিফিকেশন)
  useEffect(() => {
    if (!user?.uid) return;

    isInitialLoadRef.current = true;
    prevIdsRef.current = new Set();

    const targetQuery = isStaff
      ? query(collection(db, HOSPITAL_PATH, 'appointments'), where('isRead', '==', false))
      : query(
          collection(db, HOSPITAL_PATH, 'users', user.uid, 'notifications'),
          where('isRead', '==', false)
        );

    const unsubscribe = onSnapshot(
      targetQuery,
      (snapshot) => {
        const items = [];
        const currentIds = new Set();

        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          if (isStaff) {
            items.push({
              id: docSnap.id,
              kind: 'appointment',
              title: data.name || 'অজানা রোগী',
              subtitle: `ডাক্তার: ${data.doctorName || 'অজানা ডাক্তার'}${data.serialNo ? ` · সিরিয়াল #${data.serialNo}` : ''}`,
              time: parseDate(data.timestamp || data.createdAt),
              serialNo: data.serialNo || '',
              doctorName: data.doctorName || '',
            });
          } else {
            items.push({
              id: docSnap.id,
              kind: 'user_notif',
              title: data.title || 'নোটিফিকেশন',
              subtitle: data.body || '',
              time: parseDate(data.createdAt),
            });
          }
          currentIds.add(docSnap.id);
        });

        items.sort((a, b) => b.time - a.time);
        setUnreadNotifications(items);
        setLoading(false);

        // ✅ প্রথম লোডের পর নতুন সিরিয়াল/নোটিফিকেশন এলে মোবাইলে OS নোটিফিকেশন দেখান
        if (!isInitialLoadRef.current) {
          const newItems = items.filter((item) => !prevIdsRef.current.has(item.id));
          newItems.forEach((item) => {
            showMobileNotification({
              title: isStaff ? '🆕 নতুন সিরিয়াল বুকিং!' : item.title,
              body: isStaff ? `${item.title} — ${item.subtitle}` : item.subtitle,
              url: isStaff ? '/dashboard' : '/my-bookings',
              tag: `alafiyah-${item.id}`,
            });
          });
        }

        isInitialLoadRef.current = false;
        prevIdsRef.current = currentIds;
      },
      (err) => {
        console.error('❌ NotificationBell listener error:', err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid, isStaff]);

  const handleEnableMobilePush = async () => {
    if (!user?.uid || enablingPush) return;
    setEnablingPush(true);
    try {
      const result = await registerAdminWebPush(user, {
        requestPermission: true,
        hospitalId: HOSPITAL_ID,
      });
      setPushPermission(getNotificationPermission());
      if (result.status === 'registered' || result.status === 'granted_local_only') {
        await showMobileNotification({
          title: '✅ মোবাইল নোটিফিকেশন চালু হয়েছে',
          body: 'এখন থেকে নতুন সিরিয়াল এলেই আপনার মোবাইলে নোটিফিকেশন পাবেন।',
          url: '/dashboard',
          tag: 'alafiyah-push-enabled',
        });
      }
    } finally {
      setEnablingPush(false);
    }
  };

  const handleMarkAsRead = async (item) => {
    try {
      const ref =
        item.kind === 'appointment'
          ? doc(db, HOSPITAL_PATH, 'appointments', item.id)
          : doc(db, HOSPITAL_PATH, 'users', user.uid, 'notifications', item.id);
      await updateDoc(ref, { isRead: true });
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const handleItemClick = async (item) => {
    await handleMarkAsRead(item);
    setShowDropdown(false);
    if (isStaff) {
      if (onOpenDashboard) onOpenDashboard();
      else navigate('/dashboard');
    } else {
      navigate('/my-bookings');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await Promise.all(unreadNotifications.map((item) => handleMarkAsRead(item)));
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  if (!user?.uid) return null;

  const unreadCount = unreadNotifications.length;
  const badgeLabel = unreadCount > 99 ? '99+' : String(unreadCount);

  return (
    <div className="notification-bell-wrapper" ref={wrapperRef}>
      <style>{BellCSS}</style>

      <button
        type="button"
        className={`notification-bell-btn ${unreadCount > 0 ? 'has-unread' : ''}`}
        onClick={() => setShowDropdown((prev) => !prev)}
        aria-label={`নোটিফিকেশন (${unreadCount}টি অপঠিত)`}
        title="নোটিফিকেশন"
      >
        {unreadCount > 0 ? <BellRing size={20} /> : <Bell size={20} />}
        {unreadCount > 0 && <span className="bell-badge">{badgeLabel}</span>}
      </button>

      {showDropdown && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <h4>{isStaff ? `নতুন সিরিয়াল (${unreadCount})` : `নোটিফিকেশন (${unreadCount})`}</h4>
            {unreadCount > 0 && (
              <button type="button" onClick={handleMarkAllRead}>
                <Check size={14} /> সব পড়া হয়েছে
              </button>
            )}
          </div>

          {/* ✅ অ্যাডমিনদের জন্য মোবাইল নোটিফিকেশন চালু করার কন্ট্রোল */}
          {isStaff && isNotificationSupported() && pushPermission === 'default' && (
            <div className="push-enable-bar">
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Smartphone size={15} />
                সিরিয়াল এলে মোবাইলে অ্যালার্ট পান
              </span>
              <button
                type="button"
                className="push-enable-btn"
                onClick={handleEnableMobilePush}
                disabled={enablingPush}
              >
                {enablingPush ? 'চালু হচ্ছে...' : 'চালু করুন'}
              </button>
            </div>
          )}

          {isStaff && pushPermission === 'granted' && (
            <div className="push-status-bar enabled">
              <Smartphone size={14} />
              <span>মোবাইল নোটিফিকেশন চালু আছে</span>
            </div>
          )}

          {isStaff && pushPermission === 'denied' && (
            <div className="push-status-bar denied">
              <BellOff size={14} />
              <span>ব্রাউজার সেটিংস থেকে নোটিফিকেশন Allow করুন</span>
            </div>
          )}

          <div className="notification-list">
            {loading ? (
              <div className="empty-notification">লোড হচ্ছে...</div>
            ) : unreadNotifications.length === 0 ? (
              <div className="empty-notification">কোনো নতুন নোটিফিকেশন নেই</div>
            ) : (
              unreadNotifications.map((notif) => (
                <div key={notif.id} className="notification-item unread">
                  <div className="notification-icon">
                    <Stethoscope size={18} />
                  </div>
                  <div
                    className="notification-content"
                    onClick={() => handleItemClick(notif)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') handleItemClick(notif);
                    }}
                  >
                    <div className="notification-title">{notif.title}</div>
                    <div className="notification-sub">{notif.subtitle}</div>
                    <div className="notification-datetime">🕒 {timeAgo(notif.time)}</div>
                  </div>

                  <button
                    type="button"
                    className="notification-read-btn"
                    onClick={() => handleMarkAsRead(notif)}
                    title="পড়া হয়েছে হিসেবে চিহ্নিত করুন"
                    aria-label="পড়া হয়েছে"
                  >
                    <Check size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
