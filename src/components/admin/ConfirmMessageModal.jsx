// src/components/admin/ConfirmMessageModal.jsx
// ==================================================
// 📩 ConfirmMessageModal — Real-time Data Sync (Fixed)
// ==================================================
import React, { useState, useEffect } from 'react';
import { X, Send, Loader2, Edit3, AlertCircle, Clock } from 'lucide-react';
import { db, doc, getDoc } from '../../firebase'; // ✅ ফায়ারবেস ইমপোর্ট
import { getAuthHeaders } from '../../utils/authHeader';

// ✅ Nur Host — Production API
const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ||
  'https://api.alafiyahhospital.com';

// ==================================================
// ✅ Quick Time Preset Options
// ==================================================
const TIME_PRESETS = [
  { label: '08:00 AM', value: '08:00 AM' },
  { label: '08:30 AM', value: '08:30 AM' },
  { label: '09:00 AM', value: '09:00 AM' },
  { label: '09:30 AM', value: '09:30 AM' },
  { label: '10:00 AM', value: '10:00 AM' },
  { label: '10:30 AM', value: '10:30 AM' },
  { label: '11:00 AM', value: '11:00 AM' },
  { label: '11:30 AM', value: '11:30 AM' },
  { label: '12:00 PM', value: '12:00 PM' },
  { label: '12:30 PM', value: '12:30 PM' },
  { label: '01:00 PM', value: '01:00 PM' },
  { label: '02:00 PM', value: '02:00 PM' },
  { label: '03:00 PM', value: '03:00 PM' },
  { label: '04:00 PM', value: '04:00 PM' },
  { label: '05:00 PM', value: '05:00 PM' },
  { label: '06:00 PM', value: '06:00 PM' },
  { label: '07:00 PM', value: '07:00 PM' },
  { label: '08:00 PM', value: '08:00 PM' },
  { label: '08:30 PM', value: '08:30 PM' },
  { label: '09:00 PM', value: '09:00 PM' },
  { label: '10:00 PM', value: '10:00 PM' },
];

// ==================================================
// ✅ Helper: Format date as DD/MM/YY
// ==================================================
const formatDateShort = (dateStr) => {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    const year = parts[0].slice(-2);
    const month = parts[1];
    const day = parts[2];
    return `${day}/${month}/${year}`;
  }
  return dateStr;
};

export default function ConfirmMessageModal({
  appointment,
  hospitalId,
  onClose,
  onSuccess,
}) {
  const [serialNo, setSerialNo] = useState('');
  const [arrivalTime, setArrivalTime] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  
  // ✅ সর্বশেষ ডেটা রাখার স্টেট
  const [latestAppointment, setLatestAppointment] = useState(appointment);
  const [loadingData, setLoadingData] = useState(true);

  // ✅ মডাল ওপেন হলে ফায়ারস্টোর থেকে সর্বশেষ ডেটা লোড করা
  useEffect(() => {
    const fetchLatestData = async () => {
      if (!appointment?.id || !hospitalId) {
        setLoadingData(false);
        return;
      }
      
      try {
        setLoadingData(true);
        const apptRef = doc(db, 'hospitals', hospitalId, 'appointments', appointment.id);
        const apptSnap = await getDoc(apptRef);
        
        if (apptSnap.exists()) {
          const data = { id: apptSnap.id, ...apptSnap.data() };
          setLatestAppointment(data);
          setSerialNo(data.serialNo || '');
          
          const now = new Date();
          const nextHour = now.getHours() + 1;
          const hour12 = nextHour > 12 ? nextHour - 12 : nextHour === 0 ? 12 : nextHour;
          const period = nextHour < 12 ? 'AM' : 'PM';
          setArrivalTime(`${String(hour12).padStart(2, '0')}:00 ${period}`);
        }
      } catch (err) {
        console.error('Error fetching latest appointment:', err);
      } finally {
        setLoadingData(false);
      }
    };
    fetchLatestData();
  }, [appointment?.id, hospitalId]);

  // ✅ লোডিং স্টেট
  if (loadingData) {
    return (
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.6)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}>
          <Loader2 className="spin" size={32} color="#1c5fa8" />
          <span style={{ fontWeight: '600', color: '#475569' }}>সর্বশেষ তথ্য লোড হচ্ছে...</span>
        </div>
      </div>
    );
  }

  if (!latestAppointment) return null;

  const englishPatientName = latestAppointment.nameEn || latestAppointment.name || 'Patient';
  const englishDoctorName = latestAppointment.doctorNameEn || latestAppointment.doctorName || 'Doctor';
  const bookingDate = latestAppointment.bookingDate || '';
  const formattedDate = formatDateShort(bookingDate);

  // ==================================================
  // ✅ নতুন মেসেজ ফরম্যাট (সর্বশেষ ডেটা ব্যবহার করে)
  // ==================================================
  const previewMessage = `Assalamu Alaikum. Your appointment with ${englishDoctorName} at Al-Afiyah Hospital is confirmed.

Patient: ${englishPatientName}
Serial: ${serialNo || latestAppointment.serialNo}
Date: ${formattedDate}
Arrival Time: ${arrivalTime}

Please arrive on time. Contact: 01886-776512`;

  const handleConfirm = async () => {
    if (!serialNo.toString().trim()) {
      setError('সিরিয়াল নম্বর দিন');
      return;
    }
    if (!arrivalTime.trim()) {
      setError('রোগীর আসার সময় দিন');
      return;
    }

    if (!window.confirm('এই তথ্য দিয়ে রোগীকে মেসেজ পাঠাতে চান?')) return;

    setSending(true);
    setError('');

    try {
      const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
      const response = await fetch(
        `${API_BASE_URL}/api/appointment/confirm-with-message`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            hospitalId,
            appointmentId: latestAppointment.id, // ✅ এখানে সর্বশেষ আইডি
            customSerial: serialNo,
            customDoctorTime: arrivalTime.trim(),
            customNote: '',
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        console.log('✅ Confirm success');
        onSuccess && onSuccess();
        onClose();
      } else {
        setError(data.error || 'মেসেজ পাঠানো যায়নি');
      }
    } catch (err) {
      console.error('❌ Confirm API error:', err);
      setError('সার্ভারে সংযোগ ব্যর্থ: ' + err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.6)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: '16px',
          maxWidth: '760px',
          width: '100%',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 25px 60px rgba(0,0,0,0.3)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '18px 24px',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#f8fafc',
          }}
        >
          <div>
            <h3
              style={{
                margin: 0,
                fontSize: '18px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Edit3 size={20} color="#1c5fa8" />
              সিরিয়াল কনফার্ম করুন
            </h3>
            <p
              style={{
                margin: '4px 0 0 0',
                fontSize: '13px',
                color: '#64748b',
              }}
            >
              {englishPatientName} · {latestAppointment.mobile} · {englishDoctorName}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: '#64748b',
            }}
          >
            <X size={22} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '20px 24px', overflowY: 'auto', flex: 1 }}>
          {error && (
            <div
              style={{
                background: '#fee2e2',
                color: '#991b1b',
                padding: '10px 14px',
                borderRadius: '8px',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '13px',
              }}
            >
              <AlertCircle size={16} /> {error}
            </div>
          )}

          {/* Serial No */}
          <div style={{ marginBottom: '20px' }}>
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: '600',
                color: '#475569',
                marginBottom: '6px',
              }}
            >
              🎫 সিরিয়াল নম্বর *
            </label>
            <input
              type="text"
              value={serialNo}
              onChange={(e) => setSerialNo(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 14px',
                border: '1.5px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '16px',
                boxSizing: 'border-box',
                fontWeight: '700',
                color: '#1c5fa8',
              }}
            />
          </div>

          {/* Patient Arrival Time */}
          <div style={{ marginBottom: '20px' }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                fontWeight: '600',
                color: '#475569',
                marginBottom: '6px',
              }}
            >
              <Clock size={14} />
              রোগী কখন আসবে *
            </label>
            <input
              type="text"
              value={arrivalTime}
              onChange={(e) => setArrivalTime(e.target.value)}
              placeholder="যেমন: 03:00 PM"
              style={{
                width: '100%',
                padding: '12px 14px',
                border: '1.5px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '15px',
                boxSizing: 'border-box',
                fontWeight: '600',
                marginBottom: '10px',
              }}
            />
            <p
              style={{
                fontSize: '12px',
                color: '#94a3b8',
                margin: '0 0 10px 0',
              }}
            >
              💡 নিচের প্রিসেট থেকে বেছে নিন অথবা নিজে লিখুন (ফরম্যাট: 03:00 PM)
            </p>

            {/* Quick Time Presets */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '6px',
                maxHeight: '120px',
                overflowY: 'auto',
                padding: '4px',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                background: '#f8fafc',
              }}
            >
              {TIME_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setArrivalTime(preset.value)}
                  style={{
                    padding: '6px 12px',
                    background:
                      arrivalTime === preset.value ? '#1c5fa8' : '#fff',
                    color: arrivalTime === preset.value ? '#fff' : '#475569',
                    border:
                      '1px solid ' +
                      (arrivalTime === preset.value ? '#1c5fa8' : '#e2e8f0'),
                    borderRadius: '20px',
                    cursor: 'pointer',
                    fontSize: '12.5px',
                    fontWeight: '600',
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Preview */}
          <div
            style={{
              background: '#f0fdf4',
              border: '1px dashed #86efac',
              borderRadius: '10px',
              padding: '14px 16px',
            }}
          >
            <div
              style={{
                fontSize: '12.5px',
                fontWeight: '700',
                color: '#166534',
                marginBottom: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '6px',
                flexWrap: 'wrap',
              }}
            >
              <span
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                📱 রোগী এই মেসেজ পাবেন
              </span>
            </div>
            <pre
              style={{
                margin: 0,
                fontSize: '14px',
                color: '#1e293b',
                whiteSpace: 'pre-wrap',
                fontFamily:
                  "'Hind Siliguri', 'Noto Sans Bengali', Arial, sans-serif",
                lineHeight: '1.7',
              }}
            >
              {previewMessage}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid #e2e8f0',
            background: '#f8fafc',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px',
          }}
        >
          <button
            onClick={onClose}
            disabled={sending}
            style={{
              padding: '10px 22px',
              background: 'transparent',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              cursor: sending ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              color: '#475569',
            }}
          >
            বাতিল
          </button>
          <button
            onClick={handleConfirm}
            disabled={sending}
            style={{
              padding: '10px 26px',
              background: sending ? '#94a3b8' : '#16a34a',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: sending ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            {sending ? (
              <>
                <Loader2 size={16} className="spin" />
                পাঠানো হচ্ছে...
              </>
            ) : (
              <>
                <Send size={16} />
                Confirm & Send
              </>
            )}
          </button>
        </div>

        <style>{`
          @keyframes spin { to { transform: rotate(360deg); } }
          .spin { animation: spin 1s linear infinite; }
        `}</style>
      </div>
    </div>
  );
}