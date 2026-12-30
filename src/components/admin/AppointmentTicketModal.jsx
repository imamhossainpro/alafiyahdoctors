// src/components/admin/AppointmentTicketModal.jsx
// ==================================================
// 🎫 Backend Doctor Booking Ticket Modal (HD PNG Export)
// ==================================================
// ✅ Admin/Staff modal (AppointmentsTable & viewDetails)
// ✅ Uses shared DoctorBookingTicketCard (Design 4A — No Serial, With Remarks)
// ✅ Optional "সম্পূর্ণ স্টাফ তথ্য" toggle + 3× HD PNG download + WhatsApp helper
// ==================================================
import React, { useRef, useState } from 'react';
import {
  X,
  Download,
  Loader2,
  MessageCircle,
  Ticket,
  Check,
} from 'lucide-react';
import { formatDateDDMMYYYY } from '../../utils/bdDate';
import DoctorBookingTicketCard, {
  downloadTicketAsPng,
} from '../ui/DoctorBookingTicketCard';

function formatBdWhatsAppPhone(mobile = '') {
  const digits = String(mobile).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('880')) return digits;
  if (digits.startsWith('0')) return `88${digits}`;
  return `880${digits}`;
}

export default function AppointmentTicketModal({
  appointment,
  patientTypeLabel,
  onClose,
}) {
  const [includeExtraStaff, setIncludeExtraStaff] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const ticketRef = useRef(null);

  if (!appointment) return null;

  const formattedDate = appointment.bookingDate
    ? `${formatDateDDMMYYYY(appointment.bookingDate)}${appointment.bookingDay ? ` (${appointment.bookingDay})` : ''}`
    : '-';

  const remarksText = String(appointment.remarks || '').trim();

  const handleDownloadPng = async () => {
    if (!ticketRef.current || downloading) return;
    setDownloading(true);
    try {
      await downloadTicketAsPng(ticketRef.current, appointment);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2500);
    } catch (err) {
      alert('টিকেট PNG ডাউনলোড করা যায়নি: ' + (err?.message || ''));
    } finally {
      setDownloading(false);
    }
  };

  const handleWhatsAppShare = () => {
    const waPhone = formatBdWhatsAppPhone(appointment.mobile);
    const lines = [
      'আসসালামু আলাইকুম,',
      'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টারে আপনার ডাক্তার বুকিং তথ্য:',
      '',
      `রোগীর নাম: ${appointment.name || '-'}`,
      `ডাক্তার: ${appointment.doctorName || '-'}`,
      appointment.doctorDept ? `বিভাগ: ${appointment.doctorDept}` : null,
      `তারিখ: ${formattedDate}`,
      appointment.doctorTime ? `সাক্ষাতের সময়: ${appointment.doctorTime}` : null,
      remarksText ? `রিমার্কস: ${remarksText}` : null,
      '',
      'ঠিকানা: বাকলিয়া এক্সেস রোড, চট্টগ্রাম',
      'হটলাইন: 01886-776512',
    ].filter((l) => l !== null);
    const text = encodeURIComponent(lines.join('\n'));
    const url = waPhone
      ? `https://wa.me/${waPhone}?text=${text}`
      : `https://wa.me/?text=${text}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(3, 21, 38, 0.74)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10050,
        padding: '16px',
        overflowY: 'auto',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: '18px',
          maxWidth: '560px',
          width: '100%',
          maxHeight: '92vh',
          overflowY: 'auto',
          boxShadow: '0 24px 60px rgba(3, 21, 38, 0.36)',
          border: '1px solid #d2e1ea',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Toolbar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            padding: '14px 18px',
            borderBottom: '1px solid #e2e8f0',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Ticket size={18} color="#064e73" />
            <span
              style={{
                fontSize: '15px',
                fontWeight: 700,
                color: '#04253e',
              }}
            >
              ডাক্তার বুকিং টিকেট (PNG)
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            style={{
              background: '#f1f5f9',
              border: 'none',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#334155',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Mode Toggle Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
            padding: '11px 18px',
            background: '#f8fafc',
            borderBottom: '1px solid #e2e8f0',
          }}
        >
          <span style={{ fontSize: '12.5px', color: '#475569', fontWeight: 600 }}>
            টিকেটের তথ্য:
          </span>
          <div
            style={{
              display: 'inline-flex',
              background: '#e2e8f0',
              borderRadius: '10px',
              padding: '3px',
              gap: '3px',
            }}
          >
            <button
              type="button"
              onClick={() => setIncludeExtraStaff(false)}
              style={{
                border: 'none',
                borderRadius: '8px',
                padding: '6px 12px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                background: !includeExtraStaff ? '#04253e' : 'transparent',
                color: !includeExtraStaff ? '#ffffff' : '#475569',
                transition: 'all 0.15s ease',
              }}
            >
              ক্লিন টিকেট (রিমার্কসসহ)
            </button>
            <button
              type="button"
              onClick={() => setIncludeExtraStaff(true)}
              style={{
                border: 'none',
                borderRadius: '8px',
                padding: '6px 12px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                background: includeExtraStaff ? '#04253e' : 'transparent',
                color: includeExtraStaff ? '#ffffff' : '#475569',
                transition: 'all 0.15s ease',
              }}
            >
              সম্পূর্ণ স্টাফ তথ্য
            </button>
          </div>
        </div>

        {/* Shared Ticket Preview */}
        <div
          style={{
            padding: '14px',
            display: 'flex',
            justifyContent: 'center',
            background: '#eaf1f5',
          }}
        >
          <DoctorBookingTicketCard
            ref={ticketRef}
            appointment={appointment}
            includeExtraStaff={includeExtraStaff}
            patientTypeLabel={patientTypeLabel}
          />
        </div>

        {/* Modal Bottom Action Buttons */}
        <div
          style={{
            padding: '14px 18px',
            borderTop: '1px solid #e2e8f0',
            background: '#ffffff',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            justifyContent: 'flex-end',
          }}
        >
          <button
            type="button"
            onClick={handleWhatsAppShare}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '10px 15px',
              borderRadius: '10px',
              border: '1px solid #bbf7d0',
              background: '#f0fdf4',
              color: '#15803d',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <MessageCircle size={16} />
            <span>WhatsApp-এ মেসেজ</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={downloading}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 18px',
              borderRadius: '10px',
              border: 'none',
              background: downloaded ? '#0f766e' : '#04253e',
              color: '#ffffff',
              fontSize: '13px',
              fontWeight: 700,
              cursor: downloading ? 'wait' : 'pointer',
              boxShadow: '0 4px 12px rgba(4, 37, 62, 0.22)',
            }}
          >
            {downloading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : downloaded ? (
              <Check size={16} />
            ) : (
              <Download size={16} />
            )}
            <span>
              {downloading
                ? 'তৈরি হচ্ছে...'
                : downloaded
                  ? 'PNG ডাউনলোড হয়েছে!'
                  : 'HD PNG ডাউনলোড'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
