// src/dpb/dpb.css.js
// ==================================================
// 🏥 Doctor Panel Builder — All CSS
// ==================================================
export const DPB_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700;800&display=swap');

.dpb{font-family:'Hind Siliguri','Noto Sans Bengali',Arial,sans-serif;background:#f4f6fa;color:#1f2937;min-height:100vh;width:100%;}
.dpb *{box-sizing:border-box;}
.dpb h1,.dpb h2,.dpb h3,.dpb p{margin:0;padding:0;}
.dpb button{font-family:inherit;cursor:pointer;}

/* ==================================================
   ✅ HEADER
   ================================================== */
.dpb .topbar{display:flex;align-items:center;justify-content:space-between;background:#ffffff;border-bottom:1px solid #e2e6ee;padding:14px 20px;position:sticky;top:0;z-index:20;flex-wrap:wrap;gap:14px;width:100%;box-shadow:0 1px 3px rgba(15,23,42,0.04);}

.dpb .hospital-brand{display:flex;align-items:center;gap:10px;flex-shrink:0;min-width:0;}
.dpb .hospital-brand-logo{width:44px;height:44px;border-radius:10px;background:#fff;border:1px solid #e2e6ee;display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0;}
.dpb .hospital-brand-logo img{width:100%;height:100%;object-fit:contain;display:block;}
.dpb .hospital-brand-name{font-size:19px;font-weight:800;color:#1c5fa8;letter-spacing:0.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:'Hind Siliguri','Noto Sans Bengali',Arial,sans-serif;}

.dpb .topbar-right{display:flex;align-items:center;gap:10px;flex-shrink:0;}
.dpb .topbar-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap;}

.dpb .header-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:10px 18px;border:1.5px solid transparent;border-radius:10px;font-size:14px;font-weight:700;font-family:inherit;cursor:pointer;transition:all 0.2s ease;white-space:nowrap;text-decoration:none;}
.dpb .header-btn svg{flex-shrink:0;}
.dpb .header-btn.btn-teal{background:linear-gradient(135deg,#0d9488 0%,#14b8a6 100%);color:#fff;box-shadow:0 3px 10px rgba(13,148,136,0.30);}
.dpb .header-btn.btn-teal:hover{background:linear-gradient(135deg,#0f766e 0%,#0d9488 100%);transform:translateY(-1px);box-shadow:0 5px 14px rgba(13,148,136,0.40);}
.dpb .header-btn.btn-blue-outline{background:#fff;color:#1c5fa8;border-color:#1c5fa8;}
.dpb .header-btn.btn-blue-outline:hover{background:#eaf2fb;transform:translateY(-1px);box-shadow:0 3px 10px rgba(28,95,168,0.20);}
.dpb .header-btn.btn-gray-outline{background:#f8fafc;color:#475569;border-color:#cbd5e1;}
.dpb .header-btn.btn-gray-outline:hover{background:#f1f5f9;border-color:#94a3b8;color:#334155;transform:translateY(-1px);}
.dpb .header-btn.btn-red{background:#dc2626;color:#fff;}
.dpb .header-btn.btn-red:hover{background:#b91c1c;transform:translateY(-1px);box-shadow:0 4px 12px rgba(220,38,38,0.35);}

/* ✅ NEW: "সকল ডাক্তার" header button */
.dpb .header-btn.btn-all-doctors{background:#fff;color:#0d9488;border-color:#0d9488;}
.dpb .header-btn.btn-all-doctors:hover{background:#ecfdf5;transform:translateY(-1px);box-shadow:0 3px 10px rgba(13,148,136,0.20);}

.dpb .save-indicator{font-size:12.5px;color:#6b7280;white-space:nowrap;}

/* ==================================================
   ✅ MOBILE BUTTON BAR (Reference Design)
   Shows only on mobile (< 767px)
   ================================================== */
.dpb .mobile-button-bar{display:none;flex-direction:column;gap:10px;padding:12px 16px;background:#ffffff;border-bottom:1px solid #e2e6ee;}

.dpb .mobile-button-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;}

.dpb .mobile-action-btn{display:flex;align-items:center;justify-content:center;gap:6px;padding:12px 10px;border-radius:10px;font-size:13px;font-weight:700;font-family:'Hind Siliguri','Noto Sans Bengali',Arial,sans-serif;cursor:pointer;transition:all 0.2s ease;border:1.5px solid transparent;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;}
.dpb .mobile-action-btn svg{flex-shrink:0;}
.dpb .mobile-action-btn span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.dpb .mobile-action-btn.btn-teal{background:linear-gradient(135deg,#0d9488 0%,#14b8a6 100%);color:#ffffff;box-shadow:0 3px 10px rgba(13,148,136,0.30);}
.dpb .mobile-action-btn.btn-teal:active{transform:scale(0.97);}
.dpb .mobile-action-btn.btn-blue-outline{background:#ffffff;color:#1c5fa8;border-color:#1c5fa8;}
.dpb .mobile-action-btn.btn-blue-outline:active{background:#eaf2fb;}
.dpb .mobile-action-btn.btn-gray-outline{background:#f8fafc;color:#475569;border-color:#cbd5e1;}
.dpb .mobile-action-btn.btn-gray-outline:active{background:#f1f5f9;}

/* ==================================================
   ✅ MOBILE MENU (Hamburger Drawer)
   ================================================== */
.dpb .mobile-menu-btn{display:none;align-items:center;justify-content:center;width:44px;height:44px;background:#f1f5f9;border:1px solid #e2e8f0;border-radius:10px;cursor:pointer;color:#1c5fa8;transition:all 0.2s;flex-shrink:0;}
.dpb .mobile-menu-btn:hover{background:#e2e8f0;}

.dpb .mobile-nav-overlay{display:none;position:fixed;inset:0;background:rgba(15,23,42,0.5);z-index:100;}
.dpb .mobile-nav-overlay.is-open{display:block;}

.dpb .mobile-nav-panel{position:fixed;top:0;right:0;height:100vh;width:290px;max-width:88vw;background:#fff;z-index:101;padding:20px;box-shadow:-10px 0 30px rgba(15,23,42,0.2);transform:translateX(100%);transition:transform 0.25s ease;overflow-y:auto;box-sizing:border-box;}
.dpb .mobile-nav-panel.is-open{transform:translateX(0);}

.dpb .mobile-nav-header{display:flex;align-items:center;justify-content:space-between;padding-bottom:16px;border-bottom:1px solid #e2e6ee;margin-bottom:16px;}
.dpb .mobile-nav-title{font-size:16px;font-weight:700;color:#1c5fa8;}
.dpb .mobile-nav-close{width:38px;height:38px;display:flex;align-items:center;justify-content:center;background:#f1f5f9;border:none;border-radius:8px;cursor:pointer;color:#475569;}
.dpb .mobile-nav-close:hover{background:#e2e8f0;}

.dpb .mobile-nav-items{display:flex;flex-direction:column;gap:8px;}
.dpb .mobile-nav-item{display:flex;align-items:center;gap:12px;padding:13px 14px;background:transparent;border:none;border-radius:10px;font-size:14.5px;font-weight:600;color:#475569;text-align:left;cursor:pointer;font-family:inherit;width:100%;box-sizing:border-box;}
.dpb .mobile-nav-item:hover{background:#f1f5f9;color:#1c5fa8;}
.dpb .mobile-nav-item.is-active{background:#1c5fa8;color:#fff;}
.dpb .mobile-nav-item.booking-item{background:linear-gradient(135deg,#0d9488,#14b8a6);color:#fff;font-weight:700;}
.dpb .mobile-nav-item.booking-item:hover{background:linear-gradient(135deg,#0f766e,#0d9488);}
.dpb .mobile-nav-item svg{flex-shrink:0;}

/* ==================================================
   ✅ PANEL SWITCHER
   ================================================== */
.dpb .panel-switcher{display:flex;align-items:center;gap:10px;padding:10px 20px;background:#fff;border-bottom:1px solid #e2e6ee;flex-wrap:wrap;position:relative;z-index:18;}
.dpb .panel-switcher-scroll{display:flex;gap:6px;flex-wrap:wrap;flex:1;min-width:0;}
.dpb .panel-pill{display:flex;align-items:center;border:1px solid #e2e6ee;background:#fff;padding:5px 10px;border-radius:20px;font-size:13px;font-weight:600;color:#1f2937;cursor:pointer;transition:all 0.2s ease;gap:4px;box-shadow:0 1px 3px rgba(0,0,0,0.04);}
.dpb .panel-pill:hover{border-color:#1c5fa8;color:#1c5fa8;transform:translateY(-1px);box-shadow:0 3px 8px rgba(28,95,168,0.15);}
.dpb .panel-pill.active{background:#1c5fa8;color:#fff;border-color:#1c5fa8;box-shadow:0 4px 10px rgba(28,95,168,0.35);}
.dpb .panel-pill-label{background:transparent;border:none;font-weight:600;font-size:13px;color:inherit;cursor:pointer;}
.dpb .panel-pill-icon{background:transparent;border:none;display:flex;align-items:center;gap:2px;color:inherit;cursor:pointer;font-size:11px;font-weight:600;padding:2px 4px;border-radius:8px;}
.dpb .panel-pill-icon:hover{background:rgba(28,95,168,0.15);}
.dpb .panel-pill-icon.danger-confirm{color:#dc2626;font-weight:700;}
.dpb .panel-add-btn{padding:7px 14px;font-size:12.5px;border-radius:12px;}

/* ==================================================
   ✅ LOADING
   ================================================== */
.dpb .loading-screen{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;gap:10px;color:#6b7280;}
.dpb .spin{animation:dpb-spin 1s linear infinite;}
@keyframes dpb-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes spin{to{transform:rotate(360deg)}}
.spin{animation:spin 1s linear infinite;}

/* ==================================================
   ✅ EDIT PANEL
   ================================================== */
.dpb .edit-panel{max-width:880px;margin:0 auto;padding:20px;display:flex;flex-direction:column;gap:18px;}
.dpb .panel-section{background:#fff;border:1px solid #e2e6ee;border-radius:14px;padding:18px 20px;}
.dpb .section-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;flex-wrap:wrap;gap:8px;}
.dpb .panel-section > label{font-weight:700;font-size:14.5px;color:#1f2937;display:block;}
.dpb .section-header label{font-weight:700;font-size:14.5px;color:#1f2937;}
.dpb .section-hint{font-size:12.5px;color:#6b7280;margin:4px 0 10px;}

.dpb .day-buttons{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 10px;}
.dpb .day-btn{border:1px solid #e2e6ee;background:#fff;padding:7px 14px;border-radius:20px;font-size:12.5px;color:#1f2937;transition:all 0.2s ease;box-shadow:0 1px 2px rgba(0,0,0,0.04);}
.dpb .day-btn:hover{border-color:#1c5fa8;color:#1c5fa8;transform:translateY(-1px);box-shadow:0 3px 8px rgba(28,95,168,0.15);}

.dpb .input,.dpb .textarea{width:100%;border:1px solid #e2e6ee;border-radius:10px;padding:10px 14px;font-size:14px;font-family:inherit;color:#1f2937;background:#fff;transition:all 0.2s;}
.dpb .input:focus,.dpb .textarea:focus{outline:none;border-color:#1c5fa8;box-shadow:0 0 0 3px rgba(28,95,168,0.14);}
.dpb .textarea{resize:vertical;line-height:1.5;}
.dpb .field{margin-bottom:12px;}
.dpb .field label,.dpb .modal-body label{display:block;font-size:12.5px;font-weight:600;color:#6b7280;margin:0 0 5px;}

.dpb .checkbox-row{display:flex;align-items:center;gap:8px;font-size:13px;color:#1f2937;cursor:pointer;font-weight:500;}
.dpb .checkbox-row input{width:16px;height:16px;cursor:pointer;flex-shrink:0;}

/* ==================================================
   ✅ BUTTONS
   ================================================== */
.dpb .btn{display:inline-flex;align-items:center;gap:6px;border:none;border-radius:12px;padding:9px 16px;font-size:13.5px;font-weight:600;white-space:nowrap;transition:all 0.2s ease;}
.dpb .btn-primary{background:#1c5fa8;color:#fff;box-shadow:0 3px 10px rgba(28,95,168,0.30);}
.dpb .btn-primary:hover{background:#154a82;transform:translateY(-1px);box-shadow:0 5px 14px rgba(28,95,168,0.40);}
.dpb .btn-primary:disabled{background:#b9c9dd;cursor:not-allowed;box-shadow:none;transform:none;}
.dpb .btn-secondary{background:#eef1f7;color:#1f2937;box-shadow:0 2px 6px rgba(0,0,0,0.06);}
.dpb .btn-secondary:hover{background:#e2e6ee;transform:translateY(-1px);box-shadow:0 4px 10px rgba(0,0,0,0.10);}
.dpb .btn-danger{background:#dc2626;color:#fff;box-shadow:0 3px 10px rgba(220,38,38,0.30);}
.dpb .btn-danger:hover{background:#b91c1c;transform:translateY(-1px);box-shadow:0 5px 14px rgba(220,38,38,0.40);}
.dpb .btn-outline{background:#fff;border:1px solid #e2e6ee;color:#1f2937;box-shadow:0 1px 3px rgba(0,0,0,0.04);}
.dpb .btn-outline:hover{border-color:#cbd5e1;box-shadow:0 3px 8px rgba(0,0,0,0.08);transform:translateY(-1px);}

.dpb .toggle-all-btn{background:#1c5fa8;color:#fff;border:none;border-radius:20px;padding:5px 16px;font-size:12px;font-weight:600;cursor:pointer;transition:all 0.2s ease;box-shadow:0 2px 8px rgba(28,95,168,0.30);}
.dpb .toggle-all-btn:hover{background:#154a82;transform:translateY(-1px);box-shadow:0 4px 12px rgba(28,95,168,0.40);}

.dpb .dept-toggle-btn{background:transparent;border:1.5px solid #1c5fa8;color:#1c5fa8;border-radius:20px;padding:3px 12px;font-size:11px;font-weight:600;cursor:pointer;transition:all 0.2s ease;}
.dpb .dept-toggle-btn:hover{background:#eaf2fb;box-shadow:0 2px 6px rgba(28,95,168,0.15);}

/* ==================================================
   ✅ DEPARTMENT CARDS
   ================================================== */
.dpb .dept-card{border:1px solid #e2e6ee;border-left:5px solid #ccc;border-radius:14px;margin-bottom:14px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.03);}
.dpb .dept-card-header{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:#fafbfd;flex-wrap:wrap;gap:8px;}
.dpb .dept-card-title{display:flex;align-items:center;gap:9px;flex-wrap:wrap;}
.dpb .dept-card-icon{width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.dpb .dept-card-title strong{font-size:14.5px;}
.dpb .dept-doctor-count{font-size:11.5px;color:#6b7280;background:#eef1f7;padding:3px 10px;border-radius:20px;}
.dpb .dept-card-actions{display:flex;gap:4px;}

.dpb .icon-btn{background:transparent;border:1px solid transparent;border-radius:8px;width:32px;height:32px;display:flex;align-items:center;justify-content:center;color:#6b7280;flex-shrink:0;transition:all 0.2s ease;}
.dpb .icon-btn:hover{background:#eef1f7;color:#1f2937;box-shadow:0 2px 6px rgba(0,0,0,0.08);}
.dpb .icon-btn:disabled{opacity:0.35;cursor:not-allowed;box-shadow:none;}
.dpb .icon-btn.danger-confirm{background:#dc2626;color:#fff;width:auto;padding:0 12px;font-size:11px;font-weight:700;box-shadow:0 2px 8px rgba(220,38,38,0.30);}
.dpb .icon-btn.link-btn{color:#0891b2;}
.dpb .icon-btn.link-btn:hover{background:#cffafe;color:#0e7490;}

.dpb .doctor-mini-list{padding:4px 14px 12px;}
.dpb .doctor-row{display:flex;align-items:center;justify-content:space-between;padding:9px 4px;border-top:1px dashed #e2e6ee;gap:10px;}
.dpb .doctor-checkbox{width:18px;height:18px;flex-shrink:0;cursor:pointer;accent-color:#1c5fa8;margin-right:4px;}
.dpb .doctor-row-info{min-width:0;flex:1;}
.dpb .doctor-row-name{font-size:16px;font-weight:700;color:#1f2937;}
.dpb .doctor-row-specialty{font-size:12px;color:#6b7280;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:280px;}
.dpb .doctor-row-time-slots{font-size:12px;color:#b45309;margin-top:4px;display:flex;flex-direction:column;gap:2px;}
.dpb .doctor-row-time-slot-item{background:#fef3c7;padding:3px 12px;border-radius:12px;display:inline-block;width:fit-content;}
.dpb .doctor-row-actions{display:flex;gap:2px;flex-shrink:0;}

.dpb .add-doctor-btn{display:flex;align-items:center;gap:6px;width:100%;justify-content:center;border:1.5px dashed #e2e6ee;background:transparent;border-radius:10px;padding:10px;font-size:12.5px;color:#6b7280;margin-top:6px;transition:all 0.2s ease;}
.dpb .add-doctor-btn:hover{border-color:#1c5fa8;color:#1c5fa8;background:#f0f7ff;box-shadow:0 2px 8px rgba(28,95,168,0.10);}

.dpb .empty-state{text-align:center;color:#6b7280;font-size:13px;padding:20px;}

/* ==================================================
   ✅ FOOTER FORM
   ================================================== */
.dpb .footer-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 16px;}
@media (max-width:600px){.dpb .footer-form-grid{grid-template-columns:1fr;}}
.dpb .danger-zone{border:1px dashed #f0b4b4;background:#fff8f8;border-radius:12px;padding:14px 16px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;}
.dpb .danger-zone-title{font-weight:700;font-size:13.5px;margin-bottom:2px;}
.dpb .danger-zone-text{font-size:12.5px;color:#8a3a3a;}

/* ==================================================
   ✅ MODALS
   ================================================== */
.dpb .modal-overlay{position:fixed;inset:0;background:rgba(15,23,42,0.5);display:flex;align-items:center;justify-content:center;z-index:100;padding:16px;}
.dpb .modal-box{background:#fff;border-radius:16px;max-width:520px;width:100%;max-height:88vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.25);}
.dpb .modal-header{display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid #e2e6ee;}
.dpb .modal-header h3{font-size:16px;}
.dpb .modal-body{padding:16px 20px;overflow-y:auto;}
.dpb .modal-footer{display:flex;justify-content:flex-end;gap:8px;padding:14px 20px;border-top:1px solid #e2e6ee;}

.dpb .icon-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;}
.dpb .icon-choice{border:1.5px solid #e2e6ee;background:#fff;border-radius:10px;height:38px;display:flex;align-items:center;justify-content:center;transition:all 0.2s ease;}
.dpb .icon-choice:hover{transform:translateY(-1px);box-shadow:0 3px 8px rgba(0,0,0,0.08);}
.dpb .color-grid{display:flex;flex-wrap:wrap;gap:8px;}
.dpb .color-choice{width:34px;height:34px;border-radius:50%;border:2px solid transparent;padding:0;transition:all 0.2s ease;}
.dpb .color-choice:hover{transform:scale(1.08);}
.dpb .color-choice.selected{border-color:#1f2937;box-shadow:0 0 0 2px #fff inset;}

/* ==================================================
   ✅ PREVIEW PANEL
   ================================================== */
.dpb .preview-wrap{max-width:1000px;margin:0 auto;padding:20px;}
.dpb .preview-toolbar{display:flex;justify-content:flex-end;gap:10px;margin-bottom:14px;flex-wrap:wrap;}
.dpb .preview-toolbar .btn{font-size:13px;padding:9px 18px;border-radius:12px;}
.dpb .poster-page{background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 2px 18px rgba(15,23,42,0.08);border:1px solid #e2e6ee;}
.dpb .poster-header{background:linear-gradient(120deg,#4fa3d1,#1c5fa8);padding:20px 20px;text-align:center;}
.dpb .poster-header h1{color:#fff;font-size:28px;font-weight:800;letter-spacing:0.3px;font-family:'Hind Siliguri','Noto Sans Bengali',Arial,sans-serif;}
.dpb .poster-body{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;padding:20px;align-items:start;text-align:left;}
.dpb .poster-column{display:flex;flex-direction:column;gap:14px;min-width:0;}
.dpb .poster-end-line{display:none;}
@media (max-width:768px){.dpb .poster-body{grid-template-columns:1fr;gap:14px;padding:14px;}.dpb .poster-header h1{font-size:20px;}}

.dpb .dept-block{margin-bottom:0;display:block;width:100%;}
.dpb .dept-header-wrap{display:flex;align-items:center;margin-bottom:8px;}
.dpb .dept-icon-box{width:34px;height:34px;background:#fff;border:2px solid;border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;position:relative;z-index:2;box-shadow:0 1px 3px rgba(0,0,0,0.15);}
.dpb .dept-ribbon{flex:1;margin-left:-12px;padding:6px 14px 6px 22px;color:#fff;font-weight:700;font-size:17px;clip-path:polygon(0 0,94% 0,100% 50%,94% 100%,0 100%);min-height:34px;display:flex;align-items:center;}

/* ==================================================
   ✅ DOCTOR ENTRY (Modern Web/Mobile Card + Clean A4 Print/Poster)
   ================================================== */
.dpb .doctor-entry{margin-bottom:14px;padding:14px 15px;background:#ffffff;border:1px solid #e2e8f0;border-left:4px solid #1c5fa8;border-radius:14px;box-shadow:0 2px 10px rgba(15,23,42,0.045);text-align:left;transition:transform 0.2s ease,box-shadow 0.2s ease,border-color 0.2s ease;}
.dpb .doctor-entry:hover{border-color:#cbd5e1;box-shadow:0 8px 22px rgba(28,95,168,0.09);transform:translateY(-1px);}
.dpb .dept-block .doctor-entry:last-child{margin-bottom:0;}
.dpb .doctor-entry-head{display:flex;align-items:flex-start;gap:11px;}
.dpb .doctor-entry-avatar{width:48px;height:48px;border-radius:12px;background:linear-gradient(135deg,#eff6ff 0%,#ccfbf1 100%);color:#1c5fa8;border:1px solid #bfdbfe;display:flex;align-items:center;justify-content:center;flex-shrink:0;overflow:hidden;}
.dpb .doctor-entry-avatar img{width:100%;height:100%;object-fit:cover;display:block;}
.dpb .doctor-entry-identity{flex:1;min-width:0;}
.dpb .doctor-name{color:#0f2f57;font-weight:800;font-size:19.5px;line-height:1.25;margin-bottom:2px;}
.dpb .doctor-name-link{color:inherit;text-decoration:none;transition:color 0.15s ease;}
.dpb .doctor-name-link:hover{color:#1c5fa8;}
.dpb .doctor-specialty{color:#0f766e;font-weight:700;font-size:13.5px;line-height:1.35;white-space:pre-line;margin-top:2px;}
.dpb .doctor-entry-share-btn{width:32px;height:32px;border-radius:50%;border:1px solid #e2e8f0;background:#f8fafc;color:#64748b;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:all 0.18s ease;}
.dpb .doctor-entry-share-btn:hover{background:#eff6ff;color:#1c5fa8;border-color:#bfdbfe;}
.dpb .doctor-entry-share-btn.copied{background:#dcfce7;color:#15803d;border-color:#86efac;}
.dpb .doctor-quals{color:#334155;font-size:12.5px;line-height:1.5;white-space:pre-line;margin-top:8px;}
.dpb .doctor-workplace{color:#475569;font-size:12.2px;line-height:1.45;white-space:pre-line;margin-top:5px;display:flex;align-items:flex-start;gap:5px;}
.dpb .doctor-meta-icon{flex-shrink:0;margin-top:2.5px;color:#64748b;}
.dpb .doctor-time-slots{margin-top:9px;display:flex;flex-wrap:wrap;gap:6px;}
.dpb .doctor-time-slot-item{background:#fffbeb;border:1px solid #fde68a;padding:5px 12px;border-radius:10px;font-size:12.8px;color:#92400e;font-weight:700;display:inline-flex;align-items:center;gap:5px;width:fit-content;line-height:1.35;}
.dpb .doctor-time-icon{flex-shrink:0;color:#b45309;}
.dpb .doctor-time-label{font-weight:700;color:#b45309;font-size:12.8px;white-space:nowrap;}
.dpb .doctor-off-alert{margin-top:10px;padding:10px 12px;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;color:#991b1b;display:flex;align-items:flex-start;gap:8px;}
.dpb .empty-dept-note{font-size:11.5px;color:#6b7280;font-style:italic;}

/* ==================================================
   ✅ BALANCED DUAL ACTIONS ("প্রোফাইল ও রিভিউ" + "সিরিয়াল দিন")
   ================================================== */
.dpb .doctor-entry-actions{display:flex;align-items:stretch;gap:8px;margin-top:12px;padding-top:11px;border-top:1px dashed #e2e8f0;}
.dpb .doctor-profile-btn{flex:0.95;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:10px 11px;background:#f0f7ff;color:#1c5fa8 !important;border:1px solid #bfdbfe;border-radius:10px;font-size:13px;font-weight:700;font-family:'Hind Siliguri','Noto Sans Bengali',Arial,sans-serif;text-decoration:none;cursor:pointer;transition:all 0.2s ease;white-space:nowrap;box-sizing:border-box;}
.dpb .doctor-profile-btn:hover{background:#dbeafe;border-color:#93c5fd;transform:translateY(-1px);}
.dpb .serial-booking-button{flex:1.15;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:10px 14px;background:linear-gradient(135deg,#1c5fa8 0%,#0d9488 100%);color:#ffffff !important;font-size:13.8px;font-weight:700;font-family:'Hind Siliguri','Noto Sans Bengali',Arial,sans-serif;text-decoration:none;border:none;border-radius:10px;cursor:pointer;transition:all 0.22s cubic-bezier(0.4, 0, 0.2, 1);box-shadow:0 3px 12px rgba(13,148,136,0.28);letter-spacing:0.2px;position:relative;overflow:hidden;white-space:nowrap;box-sizing:border-box;}
.dpb .serial-booking-button.is-off{background:linear-gradient(135deg,#64748b 0%,#475569 100%);box-shadow:0 3px 10px rgba(71,85,105,0.25);}
.dpb .serial-booking-button::before{content:'';position:absolute;top:0;left:-100%;width:100%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.22),transparent);transition:left 0.5s ease;}
.dpb .serial-booking-button:hover::before{left:100%;}
.dpb .serial-booking-button:hover{filter:brightness(1.06);transform:translateY(-1px);box-shadow:0 6px 18px rgba(13,148,136,0.36);}
.dpb .serial-booking-button:active{transform:translateY(0);box-shadow:0 2px 8px rgba(13,148,136,0.25);}
.dpb .serial-booking-button:focus-visible{outline:3px solid rgba(13,148,136,0.35);outline-offset:2px;}
.dpb .serial-booking-button .btn-icon-left{flex-shrink:0;transition:transform 0.2s ease;}
.dpb .serial-booking-button .btn-icon-right{flex-shrink:0;transition:transform 0.22s ease;}
.dpb .serial-booking-button:hover .btn-icon-right{transform:translateX(3px);}
.dpb .serial-booking-button:hover .btn-icon-left{transform:scale(1.05);}
@media (max-width: 480px) {
  .dpb .doctor-entry{padding:12px 13px;border-radius:13px;}
  .dpb .doctor-entry-avatar{width:44px;height:44px;border-radius:11px;}
  .dpb .doctor-name{font-size:18px;}
  .dpb .doctor-profile-btn{padding:9.5px 9px;font-size:12.4px;gap:5px;}
  .dpb .serial-booking-button{padding:9.5px 11px;font-size:13.2px;gap:5px;}
}

/* ==================================================
   ✅ POSTER FOOTER (Modern, Clickable, Mobile-first)
   ================================================== */
.dpb .poster-footer{display:flex;flex-direction:column;align-items:center;gap:16px;background:linear-gradient(180deg,#f0f6fc 0%,#e7f1fb 100%);padding:22px 18px 16px;border-top:3px solid #1c5fa8;text-align:center;}
.dpb .footer-section{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%;max-width:560px;}
.dpb .footer-line{display:inline-flex;align-items:center;justify-content:center;gap:7px;white-space:pre-line;font-size:15px;color:#1e293b;font-weight:500;text-decoration:none;}
.dpb .footer-website-link{color:#1c5fa8;font-weight:600;}
.dpb .footer-website-link:hover{text-decoration:underline;}
.dpb .footer-map-section{max-width:640px;}
.dpb .footer-map-embed{position:relative;width:100%;height:240px;border-radius:14px;overflow:hidden;border:2px solid #cbd5e1;background:#dbeafe;box-shadow:0 4px 14px rgba(15,23,42,0.08);}
.dpb .footer-map-placeholder{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:8px;font-size:13.5px;font-weight:600;color:#1c5fa8;background:linear-gradient(135deg,#eff6ff,#dbeafe);}
@media (max-width:480px){.dpb .footer-map-embed{height:210px;}}
.dpb .footer-contact-box{padding-top:12px;border-top:1px solid #cbd5e1;}
.dpb .footer-contact-label{font-weight:700;color:#1c5fa8;font-size:15.5px;}
.dpb .footer-phone-list{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;width:100%;}
.dpb .footer-phone-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:10px 18px;border-radius:10px;background:#0d9488;color:#ffffff;font-weight:700;font-size:16px;text-decoration:none;box-shadow:0 4px 12px rgba(13,148,136,0.22);transition:transform 0.15s,background 0.15s;}
.dpb .footer-phone-btn:hover{background:#0f766e;transform:translateY(-1px);}
.dpb .footer-social-box{flex-direction:row;flex-wrap:wrap;justify-content:center;gap:10px;padding-top:12px;border-top:1px solid #cbd5e1;}
.dpb .footer-social-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:10px 16px;border-radius:10px;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;transition:transform 0.15s,opacity 0.15s;}
.dpb .footer-social-btn:hover{opacity:0.92;transform:translateY(-1px);}
.dpb .footer-social-btn.btn-facebook{background:#1877f2;box-shadow:0 4px 12px rgba(24,119,242,0.24);}
.dpb .footer-social-btn.btn-youtube{background:#ff0000;box-shadow:0 4px 12px rgba(255,0,0,0.22);}
.dpb .footer-copyright{display:inline-flex;align-items:center;justify-content:center;gap:6px;width:100%;padding-top:12px;border-top:1px solid #cbd5e1;font-size:12.5px;font-weight:600;color:#475569;}
.dpb .hospital-name{font-size:19px;font-weight:800;color:#1c5fa8;letter-spacing:0.5px;}
.dpb .hospital-subtitle{font-size:20.5px;color:#555;font-weight:600;letter-spacing:0.5px;}

.dpb .doctor-entry,.dpb .doctor-row,.dpb .doctor-name,.dpb .doctor-quals,.dpb .doctor-specialty,.dpb .doctor-workplace,.dpb .doctor-time-slots,.dpb .doctor-row-name,.dpb .doctor-row-specialty{text-align:left !important;}

/* ==================================================
   ✅ DOCTOR LINK MODAL
   ================================================== */
.dpb .link-modal-input{display:flex;gap:8px;align-items:center;background:#f8fafc;border:1.5px solid #e2e6ee;border-radius:10px;padding:8px 12px;font-size:13px;}
.dpb .link-modal-input input{flex:1;border:none;background:transparent;outline:none;font-family:monospace;font-size:13px;color:#1e293b;padding:6px 0;}
.dpb .qr-container{text-align:center;padding:20px;background:#f8fafc;border-radius:12px;border:1px dashed #cbd5e1;margin-top:16px;}
.dpb .qr-container canvas,.dpb .qr-container img{max-width:220px;height:auto;border-radius:8px;}

/* ==================================================
   ✅ DOCTOR IMAGE UPLOAD
   ================================================== */
.dpb .doctor-image-upload{display:flex;align-items:center;gap:16px;flex-wrap:wrap;}
.dpb .doctor-image-preview{width:90px;height:90px;border-radius:50%;border:2px solid #e2e6ee;overflow:hidden;background:#f8fafc;display:flex;align-items:center;justify-content:center;flex-shrink:0;position:relative;}
.dpb .doctor-image-preview img{width:100%;height:100%;object-fit:cover;}
.dpb .doctor-image-preview .placeholder{color:#cbd5e1;}
.dpb .doctor-thumb{width:42px;height:42px;border-radius:50%;overflow:hidden;flex-shrink:0;background:#f1f5f9;border:2px solid #e2e6ee;display:flex;align-items:center;justify-content:center;}
.dpb .doctor-thumb img{width:100%;height:100%;object-fit:cover;}
.dpb .doctor-thumb .placeholder{color:#94a3b8;}

/* ==================================================
   ✅ RESPONSIVE — Desktop → Tablet
   ================================================== */
@media (max-width: 1023px) {
  .dpb .topbar{padding:12px 16px;gap:10px;}
  .dpb .hospital-brand-name{font-size:16px;}
  .dpb .hospital-brand-logo{width:40px;height:40px;}
  .dpb .header-btn{padding:9px 14px;font-size:13px;}
}

/* ==================================================
   ✅ RESPONSIVE — Mobile (< 767px)
   ================================================== */
@media (max-width: 767px) {
  /* Show hamburger */
  .dpb .mobile-menu-btn{display:flex;}
  /* Show mobile button bar */
  .dpb .mobile-button-bar{display:flex;}
  /* Hide desktop actions */
  .dpb .topbar-actions{display:none;}
  /* Compact header */
  .dpb .topbar{padding:12px 16px;gap:10px;}
  .dpb .hospital-brand-name{font-size:16px;}
  .dpb .hospital-brand-logo{width:42px;height:42px;}
}

@media (max-width: 640px) {
  .dpb .topbar{padding:10px 14px;gap:10px;}
  .dpb .hospital-brand-name{font-size:15px;}
  .dpb .hospital-brand-logo{width:38px;height:38px;}
  .dpb .panel-switcher{padding:8px 14px;gap:6px;}
  .dpb .panel-pill{font-size:12px;padding:5px 10px;}
  .dpb .panel-pill-label{font-size:12px;}
  .dpb .panel-pill-icon{font-size:10px;padding:1px 4px;}
  .dpb .panel-add-btn{padding:7px 10px;font-size:12px;}
  .dpb .edit-panel{padding:12px;gap:12px;}
  .dpb .panel-section{padding:14px;}
  .dpb .preview-wrap{padding:10px;}
  .dpb .preview-toolbar{gap:6px;}
  .dpb .preview-toolbar .btn{padding:8px 12px;font-size:12px;}
}

@media (max-width: 420px) {
  .dpb .topbar{padding:10px 12px;gap:8px;}
  .dpb .hospital-brand-name{font-size:14px;}
  .dpb .hospital-brand-logo{width:36px;height:36px;}
  .dpb .topbar-right{gap:8px;}
  .dpb .mobile-menu-btn{width:40px;height:40px;}
  .dpb .mobile-action-btn{padding:10px 8px;font-size:12px;gap:4px;}
  .dpb .panel-pill{font-size:11px;padding:4px 9px;}
  .dpb .panel-pill-label{font-size:11px;}
  .dpb .edit-panel{padding:10px;gap:10px;}
  .dpb .panel-section{padding:12px;}
}

/* ==================================================
   ✅ PRINT (Exact A4 Portrait · 1 Page Fit · 3 Balanced Gap-Free Columns · Zero Top/Bottom Buttons)
   ================================================== */
@page {
  size: A4 portrait;
  margin: 5mm;
}

@media print {
  .no-print,
  .dpb .topbar,
  .dpb .mobile-button-bar,
  .dpb .mobile-drawer,
  .dpb .mobile-drawer-overlay,
  .dpb .panel-switcher,
  .dpb .preview-toolbar,
  .serial-booking-button,
  .doctor-profile-link-wrap,
  .poster-footer,
  .footer-map-section,
  .footer-map-embed,
  .chat-fab,
  .chat-window,
  .chat-popup,
  .chat-trash-backdrop {
    display: none !important;
  }

  html, body {
    background: #ffffff !important;
    margin: 0 !important;
    padding: 0 !important;
  }

  .dpb {
    background: #ffffff !important;
    min-height: auto !important;
  }

  .dpb .preview-wrap {
    max-width: 100% !important;
    width: 100% !important;
    padding: 0 !important;
    margin: 0 !important;
  }

  .dpb .poster-page {
    box-shadow: none !important;
    border: none !important;
    border-radius: 0 !important;
    width: 100% !important;
    min-height: 280mm !important;
    display: flex !important;
    flex-direction: column !important;
    overflow: visible !important;
  }

  .dpb .poster-header {
    padding: 10px 14px !important;
    flex-shrink: 0 !important;
  }
  .dpb .poster-header h1 {
    font-size: 20px !important;
    line-height: 1.2 !important;
  }

  .dpb .poster-body {
    flex: 1 0 auto !important;
    display: grid !important;
    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
    gap: 12px !important;
    padding: 10px 8px !important;
    align-items: start !important;
  }

  .dpb .poster-column {
    display: flex !important;
    flex-direction: column !important;
    gap: 8px !important;
    min-width: 0 !important;
  }

  .dpb .dept-block {
    break-inside: auto !important;
    page-break-inside: auto !important;
    margin-bottom: 0 !important;
  }

  .dpb .dept-header-wrap {
    margin-bottom: 4px !important;
    break-after: avoid !important;
    page-break-after: avoid !important;
  }
  .dpb .dept-icon-box {
    width: 24px !important;
    height: 24px !important;
    border-radius: 6px !important;
  }
  .dpb .dept-ribbon {
    font-size: 12.5px !important;
    padding: 3px 10px 3px 15px !important;
    min-height: 24px !important;
  }

  .dpb .doctor-entry {
    margin-bottom: 5px !important;
    padding: 0 0 0 6px !important;
    background: transparent !important;
    border-top: none !important;
    border-right: none !important;
    border-bottom: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    transform: none !important;
    border-left-width: 2.5px !important;
    break-inside: avoid !important;
    page-break-inside: avoid !important;
  }
  .dpb .doctor-entry-head {
    display: block !important;
  }
  .dpb .doctor-quals {
    margin-top: 1px !important;
  }
  .dpb .doctor-workplace {
    display: block !important;
    margin-top: 1px !important;
  }
  .dpb .doctor-time-icon {
    width: 10px !important;
    height: 10px !important;
  }
  .dpb .dept-block .doctor-entry:last-child {
    margin-bottom: 0 !important;
  }
  .dpb .doctor-name {
    font-size: 13.8px !important;
    line-height: 1.2 !important;
  }
  .dpb .doctor-quals {
    font-size: 9.2px !important;
    line-height: 1.26 !important;
  }
  .dpb .doctor-specialty {
    font-size: 10.5px !important;
    line-height: 1.22 !important;
    margin-top: 1px !important;
  }
  .dpb .doctor-workplace {
    font-size: 9.2px !important;
    line-height: 1.22 !important;
  }
  .dpb .doctor-time-slots {
    margin-top: 2.5px !important;
    gap: 2px !important;
  }
  .dpb .doctor-time-slot-item {
    font-size: 9.5px !important;
    padding: 1.5px 8px !important;
  }
  .dpb .doctor-time-label {
    font-size: 9.5px !important;
  }

  /* ✅ Dynamic Font Sizing in A4 Print based on Doctor Count */
  /* 1) কম ডাক্তার (<= 9): বড় ও আরামদায়ক ফন্ট যাতে পুরো A4 পেজ ভরে থাকে */
  .dpb .poster-page.poster-density-spacious .poster-header { padding: 14px 16px !important; }
  .dpb .poster-page.poster-density-spacious .poster-header h1 { font-size: 24px !important; }
  .dpb .poster-page.poster-density-spacious .poster-body { gap: 16px !important; padding: 16px 12px !important; }
  .dpb .poster-page.poster-density-spacious .poster-column { gap: 14px !important; }
  .dpb .poster-page.poster-density-spacious .dept-header-wrap { margin-bottom: 8px !important; }
  .dpb .poster-page.poster-density-spacious .dept-icon-box { width: 30px !important; height: 30px !important; }
  .dpb .poster-page.poster-density-spacious .dept-ribbon { font-size: 15px !important; min-height: 30px !important; padding: 4px 12px 4px 18px !important; }
  .dpb .poster-page.poster-density-spacious .doctor-entry { margin-bottom: 11px !important; padding-left: 9px !important; }
  .dpb .poster-page.poster-density-spacious .doctor-name { font-size: 17px !important; }
  .dpb .poster-page.poster-density-spacious .doctor-quals { font-size: 11px !important; line-height: 1.38 !important; }
  .dpb .poster-page.poster-density-spacious .doctor-specialty { font-size: 12.5px !important; }
  .dpb .poster-page.poster-density-spacious .doctor-workplace { font-size: 11px !important; }
  .dpb .poster-page.poster-density-spacious .doctor-time-slot-item,
  .dpb .poster-page.poster-density-spacious .doctor-time-label { font-size: 11px !important; padding: 3px 10px !important; }

  /* 2) স্ট্যান্ডার্ড (10-15 ডাক্তার): পরিচ্ছন্ন স্ট্যান্ডার্ড A4 সাইজ */
  .dpb .poster-page.poster-density-standard .poster-body { gap: 13px !important; padding: 12px 10px !important; }
  .dpb .poster-page.poster-density-standard .poster-column { gap: 10px !important; }
  .dpb .poster-page.poster-density-standard .doctor-entry { margin-bottom: 7px !important; }
  .dpb .poster-page.poster-density-standard .doctor-name { font-size: 14.5px !important; }
  .dpb .poster-page.poster-density-standard .doctor-quals { font-size: 9.8px !important; line-height: 1.3 !important; }
  .dpb .poster-page.poster-density-standard .doctor-specialty { font-size: 11px !important; }
  .dpb .poster-page.poster-density-standard .doctor-workplace { font-size: 9.6px !important; }
  .dpb .poster-page.poster-density-standard .doctor-time-slot-item,
  .dpb .poster-page.poster-density-standard .doctor-time-label { font-size: 9.8px !important; padding: 2px 9px !important; }

  /* 3) বেশি ডাক্তার (16-21): একটু ছোট ও কম্প্যাক্ট যাতে ১টি A4-এই ধরে */
  .dpb .poster-page.poster-density-compact .poster-header { padding: 8px 12px !important; }
  .dpb .poster-page.poster-density-compact .poster-header h1 { font-size: 18px !important; }
  .dpb .poster-page.poster-density-compact .poster-body { gap: 10px !important; padding: 8px 7px !important; }
  .dpb .poster-page.poster-density-compact .poster-column { gap: 6px !important; }
  .dpb .poster-page.poster-density-compact .dept-icon-box { width: 22px !important; height: 22px !important; }
  .dpb .poster-page.poster-density-compact .dept-ribbon { font-size: 11.5px !important; min-height: 22px !important; padding: 2px 8px 2px 14px !important; }
  .dpb .poster-page.poster-density-compact .doctor-entry { margin-bottom: 4.5px !important; padding-left: 6px !important; }
  .dpb .poster-page.poster-density-compact .doctor-name { font-size: 12.6px !important; }
  .dpb .poster-page.poster-density-compact .doctor-quals { font-size: 8.6px !important; line-height: 1.22 !important; }
  .dpb .poster-page.poster-density-compact .doctor-specialty { font-size: 9.8px !important; line-height: 1.2 !important; }
  .dpb .poster-page.poster-density-compact .doctor-workplace { font-size: 8.5px !important; }
  .dpb .poster-page.poster-density-compact .doctor-time-slot-item,
  .dpb .poster-page.poster-density-compact .doctor-time-label { font-size: 8.8px !important; padding: 1.5px 7px !important; }

  /* 4) অনেক বেশি ডাক্তার (22+): আল্ট্রা-কম্প্যাক্ট যাতে ১ পেজেই পুরো তালিকা থাকে */
  .dpb .poster-page.poster-density-dense .poster-header { padding: 7px 10px !important; }
  .dpb .poster-page.poster-density-dense .poster-header h1 { font-size: 16.5px !important; }
  .dpb .poster-page.poster-density-dense .poster-body { gap: 8px !important; padding: 7px 6px !important; }
  .dpb .poster-page.poster-density-dense .poster-column { gap: 5px !important; }
  .dpb .poster-page.poster-density-dense .dept-header-wrap { margin-bottom: 3px !important; }
  .dpb .poster-page.poster-density-dense .dept-icon-box { width: 20px !important; height: 20px !important; }
  .dpb .poster-page.poster-density-dense .dept-ribbon { font-size: 10.5px !important; min-height: 20px !important; padding: 2px 7px 2px 13px !important; }
  .dpb .poster-page.poster-density-dense .doctor-entry { margin-bottom: 3.5px !important; padding-left: 5px !important; }
  .dpb .poster-page.poster-density-dense .doctor-name { font-size: 11.4px !important; line-height: 1.15 !important; }
  .dpb .poster-page.poster-density-dense .doctor-quals { font-size: 7.8px !important; line-height: 1.18 !important; }
  .dpb .poster-page.poster-density-dense .doctor-specialty { font-size: 8.8px !important; line-height: 1.16 !important; }
  .dpb .poster-page.poster-density-dense .doctor-workplace { font-size: 7.8px !important; }
  .dpb .poster-page.poster-density-dense .doctor-time-slots { margin-top: 1.5px !important; }
  .dpb .poster-page.poster-density-dense .doctor-time-slot-item,
  .dpb .poster-page.poster-density-dense .doctor-time-label { font-size: 8px !important; padding: 1px 6px !important; }

  .dpb .poster-end-line {
    display: block !important;
    width: 100% !important;
    height: 0 !important;
    margin-top: auto !important;
    border-bottom: 3.5px solid #1c5fa8 !important;
    flex-shrink: 0 !important;
  }

  .dpb * {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    color-adjust: exact !important;
  }
}

/* ==================================================
   ✅ PNG / PDF POSTER EXPORT MODE (Full A4 Proportion · Dynamic Font Sizing · Zero Buttons)
   ================================================== */
body.generating-poster .dpb .no-print,
body.generating-poster .dpb .doctor-entry-actions,
body.generating-poster .dpb .doctor-entry-avatar,
body.generating-poster .dpb .doctor-entry-share-btn,
body.generating-poster .dpb .serial-booking-button,
body.generating-poster .dpb .doctor-profile-link-wrap,
body.generating-poster .dpb .poster-footer,
body.generating-poster .dpb .footer-map-section,
body.generating-poster .dpb .footer-map-embed {
  display: none !important;
}

body.generating-poster #dpb-print-area {
  width: 960px !important;
  max-width: 960px !important;
  min-height: 1350px !important;
  display: flex !important;
  flex-direction: column !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  border: none !important;
}

body.generating-poster .dpb .poster-header {
  padding: 16px 18px !important;
  flex-shrink: 0 !important;
}
body.generating-poster .dpb .poster-header h1 {
  font-size: 26px !important;
}

body.generating-poster .dpb .poster-body {
  flex: 1 0 auto !important;
  display: grid !important;
  grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
  gap: 18px !important;
  padding: 16px 18px !important;
  align-items: start !important;
}

body.generating-poster .dpb .poster-column {
  display: flex !important;
  flex-direction: column !important;
  gap: 12px !important;
  min-width: 0 !important;
}

body.generating-poster .dpb .dept-header-wrap {
  margin-bottom: 6px !important;
}
body.generating-poster .dpb .dept-ribbon {
  font-size: 15.5px !important;
  padding: 5px 12px 5px 18px !important;
  min-height: 30px !important;
}
body.generating-poster .dpb .dept-icon-box {
  width: 30px !important;
  height: 30px !important;
}
body.generating-poster .dpb .doctor-entry {
  margin-bottom: 10px !important;
  padding: 1px 0 1px 10px !important;
  background: transparent !important;
  border-top: none !important;
  border-right: none !important;
  border-bottom: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  transform: none !important;
  border-left-width: 3px !important;
}
body.generating-poster .dpb .doctor-entry-head {
  display: block !important;
}
body.generating-poster .dpb .doctor-quals {
  margin-top: 2px !important;
}
body.generating-poster .dpb .doctor-workplace {
  display: block !important;
  margin-top: 1px !important;
}
body.generating-poster .dpb .dept-block .doctor-entry:last-child {
  margin-bottom: 0 !important;
}
body.generating-poster .dpb .doctor-name {
  font-size: 18px !important;
}
body.generating-poster .dpb .doctor-quals {
  font-size: 11px !important;
  line-height: 1.35 !important;
}
body.generating-poster .dpb .doctor-specialty {
  font-size: 13px !important;
}
body.generating-poster .dpb .doctor-workplace {
  font-size: 11px !important;
}
body.generating-poster .dpb .doctor-time-slots {
  margin-top: 4px !important;
}
body.generating-poster .dpb .doctor-time-slot-item {
  font-size: 11.5px !important;
  padding: 3px 12px !important;
}
body.generating-poster .dpb .doctor-time-label {
  font-size: 11.5px !important;
}

/* ✅ Dynamic Font Tiers for PNG/PDF A4 Export */
body.generating-poster .dpb .poster-page.poster-density-spacious .poster-header { padding: 20px 22px !important; }
body.generating-poster .dpb .poster-page.poster-density-spacious .poster-header h1 { font-size: 30px !important; }
body.generating-poster .dpb .poster-page.poster-density-spacious .poster-body { gap: 22px !important; padding: 22px 20px !important; }
body.generating-poster .dpb .poster-page.poster-density-spacious .poster-column { gap: 18px !important; }
body.generating-poster .dpb .poster-page.poster-density-spacious .dept-ribbon { font-size: 18px !important; min-height: 36px !important; }
body.generating-poster .dpb .poster-page.poster-density-spacious .dept-icon-box { width: 36px !important; height: 36px !important; }
body.generating-poster .dpb .poster-page.poster-density-spacious .doctor-entry { margin-bottom: 14px !important; }
body.generating-poster .dpb .poster-page.poster-density-spacious .doctor-name { font-size: 21px !important; }
body.generating-poster .dpb .poster-page.poster-density-spacious .doctor-quals { font-size: 13px !important; line-height: 1.45 !important; }
body.generating-poster .dpb .poster-page.poster-density-spacious .doctor-specialty { font-size: 15px !important; }
body.generating-poster .dpb .poster-page.poster-density-spacious .doctor-workplace { font-size: 13px !important; }
body.generating-poster .dpb .poster-page.poster-density-spacious .doctor-time-slot-item,
body.generating-poster .dpb .poster-page.poster-density-spacious .doctor-time-label { font-size: 13px !important; padding: 4px 14px !important; }

body.generating-poster .dpb .poster-page.poster-density-compact .poster-header { padding: 12px 16px !important; }
body.generating-poster .dpb .poster-page.poster-density-compact .poster-header h1 { font-size: 23px !important; }
body.generating-poster .dpb .poster-page.poster-density-compact .poster-body { gap: 14px !important; padding: 12px 14px !important; }
body.generating-poster .dpb .poster-page.poster-density-compact .poster-column { gap: 9px !important; }
body.generating-poster .dpb .poster-page.poster-density-compact .dept-ribbon { font-size: 14px !important; min-height: 27px !important; }
body.generating-poster .dpb .poster-page.poster-density-compact .dept-icon-box { width: 27px !important; height: 27px !important; }
body.generating-poster .dpb .poster-page.poster-density-compact .doctor-entry { margin-bottom: 7px !important; }
body.generating-poster .dpb .poster-page.poster-density-compact .doctor-name { font-size: 16px !important; }
body.generating-poster .dpb .poster-page.poster-density-compact .doctor-quals { font-size: 10px !important; line-height: 1.28 !important; }
body.generating-poster .dpb .poster-page.poster-density-compact .doctor-specialty { font-size: 11.8px !important; }
body.generating-poster .dpb .poster-page.poster-density-compact .doctor-workplace { font-size: 10px !important; }
body.generating-poster .dpb .poster-page.poster-density-compact .doctor-time-slot-item,
body.generating-poster .dpb .poster-page.poster-density-compact .doctor-time-label { font-size: 10.5px !important; padding: 2px 10px !important; }

body.generating-poster .dpb .poster-page.poster-density-dense .poster-header { padding: 10px 14px !important; }
body.generating-poster .dpb .poster-page.poster-density-dense .poster-header h1 { font-size: 21px !important; }
body.generating-poster .dpb .poster-page.poster-density-dense .poster-body { gap: 11px !important; padding: 10px 11px !important; }
body.generating-poster .dpb .poster-page.poster-density-dense .poster-column { gap: 7px !important; }
body.generating-poster .dpb .poster-page.poster-density-dense .dept-ribbon { font-size: 12.8px !important; min-height: 24px !important; }
body.generating-poster .dpb .poster-page.poster-density-dense .dept-icon-box { width: 24px !important; height: 24px !important; }
body.generating-poster .dpb .poster-page.poster-density-dense .doctor-entry { margin-bottom: 5px !important; }
body.generating-poster .dpb .poster-page.poster-density-dense .doctor-name { font-size: 14.2px !important; }
body.generating-poster .dpb .poster-page.poster-density-dense .doctor-quals { font-size: 9.2px !important; line-height: 1.22 !important; }
body.generating-poster .dpb .poster-page.poster-density-dense .doctor-specialty { font-size: 10.8px !important; }
body.generating-poster .dpb .poster-page.poster-density-dense .doctor-workplace { font-size: 9.2px !important; }
body.generating-poster .dpb .poster-page.poster-density-dense .doctor-time-slot-item,
body.generating-poster .dpb .poster-page.poster-density-dense .doctor-time-label { font-size: 9.5px !important; padding: 1.5px 8px !important; }

body.generating-poster .dpb .poster-end-line {
  display: block !important;
  width: 100% !important;
  height: 5px !important;
  margin-top: auto !important;
  background: linear-gradient(120deg, #4fa3d1, #1c5fa8) !important;
  flex-shrink: 0 !important;
}
`;