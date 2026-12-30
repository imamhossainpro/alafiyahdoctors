// src/dpb/dpb.css.js
// ==================================================
// 🏥 Doctor Panel Builder — All CSS
// ==================================================
export const DPB_CSS = `
.dpb{font-family:"Tiro Bangla",'Noto Sans Bengali','Hind Siliguri',Georgia,serif;font-size:16.5px;background:#eef8f7;color:#06202f;min-height:100vh;width:100%;display:flex;flex-direction:column;font-synthesis:weight style;}
.dpb *{box-sizing:border-box;}
.dpb h1,.dpb h2,.dpb h3,.dpb p{margin:0;padding:0;}
.dpb h1,.dpb h2,.dpb h3,.dpb h4{font-family:var(--heading, "Tiro Bangla", 'Noto Sans Bengali', Georgia, serif);}
.dpb button{font-family:"Tiro Bangla",'Noto Sans Bengali','Hind Siliguri',Georgia,serif;cursor:pointer;}
.dpb a:focus-visible,.dpb button:focus-visible,.dpb input:focus-visible,.dpb select:focus-visible{outline:2px solid #07547b;outline-offset:2px;}
.dpb .topbar a:focus-visible,.dpb .topbar button:focus-visible,.dpb .panel-help-fill-card a:focus-visible{outline-color:#d3f498;}

/* ==================================================
   ✅ HEADER — FLOATING OCEAN-GLASS PILL NAVBAR (BELOW THEME)
   ================================================== */
.dpb .topbar{background:transparent;border:none;box-shadow:none;position:sticky;top:10px;z-index:60;width:100%;padding:8px 16px 0;}
.dpb .topbar-inner{max-width:1408px;margin:0 auto;padding:8px 14px;display:flex;align-items:center;justify-content:space-between;flex-wrap:nowrap;gap:10px;width:100%;border-radius:20px;background:linear-gradient(rgba(255,255,255,0.11),rgba(255,255,255,0.02) 60%),rgba(4,26,41,0.90);backdrop-filter:blur(20px) saturate(1.5);-webkit-backdrop-filter:blur(20px) saturate(1.5);box-shadow:inset 0 1px 0 rgba(255,255,255,0.24),inset 0 0 0 1px rgba(255,255,255,0.10),0 14px 34px rgba(2,16,31,0.28);}

.dpb .hospital-brand{display:flex;align-items:center;gap:9px;flex-shrink:0;min-width:0;cursor:pointer;text-decoration:none;background:none;border:none;padding:0;text-align:left;}
.dpb .hospital-brand-wordmark{height:40px;width:auto;max-width:190px;object-fit:contain;display:block;flex-shrink:0;}
.dpb .hospital-brand-logo{width:40px;height:40px;border-radius:50%;background:#ffffff;border:2px solid rgba(211,244,152,0.82);box-shadow:0 3px 12px rgba(2,16,31,0.35);display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0;padding:2px;}
.dpb .hospital-brand-logo img{width:100%;height:100%;object-fit:contain;display:block;}
.dpb .hospital-brand-text{display:flex;flex-direction:column;min-width:0;}
.dpb .hospital-brand-name{font-size:17.5px;font-weight:700;color:#ffffff;letter-spacing:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.25;font-family:var(--heading, "Tiro Bangla", 'Noto Sans Bengali', Georgia, serif);}
.dpb .hospital-brand-sub{font-size:12px;font-weight:700;color:#8edae8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.25;margin-top:1px;}

/* Center Translucent Ocean-Glass Pill Nav Container */
.dpb .topbar-center-pill{display:inline-flex;align-items:center;gap:2px;padding:3px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:14px;box-shadow:inset 0 1px 2px rgba(0,0,0,0.18);}
.dpb .pill-nav-link{display:inline-flex;align-items:center;gap:4px;height:34px;padding:0 9px;border-radius:11px;border:none;background:transparent;color:#d7edf0;font-size:14px;line-height:1.2;font-weight:600;font-family:inherit;cursor:pointer;white-space:nowrap;text-decoration:none;transition:background-color 0.18s ease,color 0.18s ease;}
.dpb .pill-nav-link:hover{color:#ffffff;background:rgba(255,255,255,0.12);}
.dpb .pill-nav-link.is-active{background:rgba(255,255,255,0.17);color:#ffffff;font-weight:700;box-shadow:inset 0 1px 0 rgba(255,255,255,0.22),0 2px 8px rgba(0,0,0,0.16);}

.dpb .topbar-right{display:flex;align-items:center;gap:7px;flex-shrink:0;}
.dpb .topbar-actions{display:flex;align-items:center;gap:7px;flex-wrap:nowrap;}

.dpb .header-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;height:37px;padding:0 12px;border:1px solid transparent;border-radius:12px;font-size:14px;font-weight:700;font-family:"Tiro Bangla",'Noto Sans Bengali',Georgia,serif;cursor:pointer;transition:background-color 0.18s ease,border-color 0.18s ease,color 0.18s ease;white-space:nowrap;text-decoration:none;line-height:1;}
.dpb .header-btn svg{flex-shrink:0;}
/* Signature Glossy Seafoam-Lime Hero CTA */
.dpb .header-btn.btn-teal{background:linear-gradient(180deg,#e4fbbd 0%,#d3f498 55%,#c3ea80 100%);color:#06202f;border-color:rgba(255,255,255,0.65);box-shadow:inset 0 1px 0 rgba(255,255,255,0.8),0 4px 14px rgba(2,16,31,0.22);}
.dpb .header-btn.btn-teal:hover{background:linear-gradient(180deg,#eefdd2 0%,#def8ab 55%,#cef08d 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,0.9),0 6px 18px rgba(2,16,31,0.28);}
/* Dark Ocean Glass Phone Pill */
.dpb .desktop-phone-pill{display:inline-flex;align-items:center;gap:5px;height:37px;padding:0 11px;border-radius:12px;background:rgba(255,255,255,0.10);border:1px solid rgba(255,255,255,0.20);color:#eef8f7;font-size:13.5px;font-weight:700;font-family:"Tiro Bangla",'Inter',Georgia,serif;text-decoration:none;white-space:nowrap;transition:background-color 0.18s ease,border-color 0.18s ease,color 0.18s ease;}
.dpb .desktop-phone-pill svg{color:#d3f498;flex-shrink:0;}
.dpb .desktop-phone-pill:hover{background:rgba(255,255,255,0.18);border-color:rgba(211,244,152,0.55);color:#ffffff;}
.dpb .header-btn.btn-blue-outline{background:rgba(255,255,255,0.10);color:#eef8f7;border-color:rgba(255,255,255,0.22);}
.dpb .header-btn.btn-blue-outline:hover{background:rgba(255,255,255,0.18);border-color:#d3f498;color:#ffffff;}
.dpb .header-btn.btn-gray-outline{background:rgba(255,255,255,0.10);color:#eef8f7;border-color:rgba(255,255,255,0.22);}
.dpb .header-btn.btn-gray-outline:hover{background:rgba(255,255,255,0.18);border-color:#d3f498;color:#ffffff;}
/* Dark Ocean Staff Chip */
.dpb .header-btn.btn-manage{background:rgba(255,255,255,0.10);color:#eef8f7;border-color:rgba(255,255,255,0.22);padding:0 12px 0 7px;}
.dpb .header-btn.btn-manage:hover,.dpb .header-btn.btn-manage.is-open{background:rgba(255,255,255,0.18);border-color:#d3f498;color:#ffffff;}
.dpb .manage-avatar{width:24px;height:24px;border-radius:50%;background:#d3f498;color:#06202f;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;flex-shrink:0;}
.dpb .header-btn.btn-red{background:rgba(239,68,68,0.18);color:#fecaca;border-color:rgba(248,113,113,0.4);}
.dpb .header-btn.btn-red:hover{background:#dc2626;color:#ffffff;}

/* Frosted Glass Dropdown Menus inside Topbar */
.dpb .nav-dropdown-wrap{position:relative;}
.dpb .nav-dropdown-panel{position:absolute;top:calc(100% + 10px);right:0;min-width:244px;background:rgba(255,255,255,0.92);backdrop-filter:blur(22px) saturate(185%);-webkit-backdrop-filter:blur(22px) saturate(185%);border:1px solid rgba(226,232,240,0.88);border-radius:16px;box-shadow:0 20px 48px rgba(9,38,74,0.16),inset 0 1px 0 #ffffff;padding:8px;z-index:999;text-align:left;}
.dpb .nav-dropdown-label{font-size:11.5px;font-weight:800;color:#64748b;letter-spacing:0;padding:6px 10px 4px;}
.dpb .nav-dropdown-item{display:flex;align-items:center;gap:10px;width:100%;padding:9px 11px;border:none;background:transparent;border-radius:10px;font-size:13.5px;font-weight:600;color:#1e293b;text-align:left;cursor:pointer;font-family:inherit;transition:background 0.15s,color 0.15s;text-decoration:none;}
.dpb .nav-dropdown-item:hover{background:rgba(13,124,115,0.08);color:#0d7c73;}
.dpb .nav-dropdown-item.is-active{background:#ecfaf8;color:#0d7c73;font-weight:700;}
.dpb .nav-dropdown-item.is-danger{color:#dc2626;}
.dpb .nav-dropdown-item.is-danger:hover{background:#fef2f2;color:#b91c1c;}
.dpb .nav-dropdown-divider{height:1px;background:#e2e8f0;margin:6px 4px;}
.dpb .mobile-nav-section-label{font-size:11.5px;font-weight:800;color:#94a3b8;letter-spacing:0;padding:10px 10px 4px;margin-top:4px;}

/* ✅ NEW: "সকল ডাক্তার" header button */
.dpb .header-btn.btn-all-doctors{background:#fff;color:#0f766e;border-color:#0f766e;}
.dpb .header-btn.btn-all-doctors:hover{background:#ecfdf5;transform:translateY(-1px);box-shadow:0 3px 10px rgba(15,118,110,0.20);}

.dpb .save-indicator{font-size:12.5px;color:#6b7280;white-space:nowrap;}

/* ==================================================
   ✅ MOBILE APP CALL PILL & ROLE ICON (Top Header Right on Mobile)
   ================================================== */
.dpb .mobile-call-pill{display:none;align-items:center;gap:5px;padding:7px 12px;border-radius:10px;background:linear-gradient(180deg,#e4fbbd 0%,#d3f498 100%);border:1px solid rgba(255,255,255,0.65);color:#06202f;font-size:12.5px;font-weight:700;text-decoration:none;white-space:nowrap;flex-shrink:0;}
.dpb .mobile-auth-icon-btn{display:none;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.24);color:#eef8f7;padding:0;cursor:pointer;flex-shrink:0;transition:background-color 0.18s ease,border-color 0.18s ease,color 0.18s ease;}
.dpb .mobile-auth-icon-btn:hover,.dpb .mobile-auth-icon-btn:active{background:rgba(255,255,255,0.20);border-color:#d3f498;color:#d3f498;}
.dpb .mobile-auth-icon-btn.is-profile{background:rgba(211,244,152,0.16);border-color:rgba(211,244,152,0.55);color:#d3f498;}
.dpb .header-bell-slot{display:inline-flex;align-items:center;flex-shrink:0;}

/* ==================================================
   ✅ NATIVE APP-STYLE 5-TAB BOTTOM NAVIGATION BAR
   Shows only on mobile (< 920px) · Hidden in print
   ================================================== */
.dpb .mobile-app-bottom-nav{display:none;position:fixed;left:0;right:0;bottom:0;z-index:85;background:rgba(255,255,255,0.84);backdrop-filter:blur(20px) saturate(185%);-webkit-backdrop-filter:blur(20px) saturate(185%);border-top:1px solid rgba(226,232,240,0.82);box-shadow:0 -8px 28px rgba(15,23,42,0.08),inset 0 1px 0 rgba(255,255,255,0.9);padding:6px 6px calc(8px + env(safe-area-inset-bottom, 0px));grid-template-columns:repeat(5, minmax(0, 1fr));align-items:end;text-align:center;}
.dpb .mnav-tab{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:4px 2px;border:none;background:transparent;color:#64748b;font-size:12.5px;font-weight:600;font-family:"Tiro Bangla",'Noto Sans Bengali',Georgia,serif;cursor:pointer;text-decoration:none;transition:color 0.15s ease;}
.dpb .mnav-tab.is-active{color:#07547b;font-weight:800;}
.dpb .mnav-center-wrap{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;margin-top:-22px;}
.dpb .mnav-center-fab{width:48px;height:48px;border-radius:16px;border:3px solid #ffffff;background:linear-gradient(135deg,#031526 0%,#07547b 100%);color:#d3f498;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 20px -4px rgba(5,46,71,0.52);cursor:pointer;transition:transform 0.15s ease;}
.dpb .mnav-center-fab:active{transform:scale(0.94);}
.dpb .mnav-center-label{font-size:11px;font-weight:800;color:#06202f;margin-top:2px;line-height:1.1;}

/* ==================================================
   ✅ APP-STYLE SLIDE-UP BOTTOM SHEET MENU
   ================================================== */
.dpb .mobile-menu-btn{display:none;align-items:center;justify-content:center;width:40px;height:40px;background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.22);border-radius:10px;cursor:pointer;color:#eef8f7;transition:background-color 0.18s ease;flex-shrink:0;}
.dpb .mobile-menu-btn:hover{background:rgba(255,255,255,0.22);}

.dpb .mobile-nav-overlay{display:none;position:fixed;inset:0;background:rgba(15,23,42,0.48);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);z-index:110;}
.dpb .mobile-nav-overlay.is-open{display:block;}

.dpb .mobile-nav-panel{position:fixed;left:0;right:0;bottom:0;max-height:84vh;background:rgba(255,255,255,0.90);backdrop-filter:blur(24px) saturate(185%);-webkit-backdrop-filter:blur(24px) saturate(185%);border-top:1px solid rgba(255,255,255,0.92);z-index:111;padding:12px 18px calc(22px + env(safe-area-inset-bottom, 0px));border-radius:24px 24px 0 0;box-shadow:0 -18px 48px rgba(15,23,42,0.22),inset 0 1px 0 #ffffff;transform:translateY(105%);visibility:hidden;transition:transform 0.26s cubic-bezier(0.22,1,0.36,1),visibility 0.26s ease;overflow-y:auto;box-sizing:border-box;}
.dpb .mobile-nav-panel.is-open{transform:translateY(0);visibility:visible;}
.dpb .mobile-sheet-handle{width:42px;height:4px;border-radius:999px;background:#cbd5e1;margin:0 auto 12px;}

.dpb .mobile-nav-header{display:flex;align-items:center;justify-content:space-between;padding-bottom:12px;border-bottom:1px solid #e2e8f0;margin-bottom:14px;}
.dpb .mobile-nav-title{font-size:16.5px;font-weight:800;color:#0f172a;}
.dpb .mobile-nav-close{width:34px;height:34px;display:flex;align-items:center;justify-content:center;background:#f1f5f9;border:none;border-radius:10px;cursor:pointer;color:#475569;}
.dpb .mobile-nav-close:hover{background:#e2e8f0;}

.dpb .mobile-sheet-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;}
.dpb .mobile-sheet-tile{display:flex;align-items:center;gap:9px;padding:12px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:13px;font-size:13.5px;font-weight:700;color:#1e293b;text-align:left;cursor:pointer;font-family:inherit;text-decoration:none;transition:background 0.15s,border-color 0.15s;}
.dpb .mobile-sheet-tile:active{background:#eef5fc;border-color:#c8def5;}
.dpb .mobile-sheet-tile.is-active{background:#eef5fc;border-color:#1c5fa8;color:#1c5fa8;}
.dpb .mobile-sheet-tile.is-teal{background:#ecfdf8;border-color:#b8ece0;color:#0f766e;}
.dpb .mobile-sheet-tile.is-danger{background:#fef2f2;border-color:#fecaca;color:#dc2626;}
.dpb .mobile-sheet-tile svg{flex-shrink:0;}
.dpb .mobile-sheet-account{margin-top:14px;padding-top:12px;border-top:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;}

/* ==================================================
   ✅ CENTERED APPLE GLASSMORPHISM DAY-OF-WEEK PILL BAR
   ================================================== */
.dpb .panel-switcher{display:flex;align-items:center;justify-content:flex-start;padding:0;background:transparent;border-bottom:none;position:relative;z-index:18;width:auto;}
.dpb .panel-switcher-scroll{display:inline-flex;align-items:center;gap:4px;padding:5px;background:rgba(255,255,255,0.78);backdrop-filter:blur(20px) saturate(185%);-webkit-backdrop-filter:blur(20px) saturate(185%);border:1px solid rgba(255,255,255,0.92);border-radius:9999px;box-shadow:0 10px 28px -8px rgba(15,23,42,0.10),0 2px 6px rgba(15,23,42,0.04),inset 0 1px 0 #ffffff;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;}
.dpb .panel-switcher-scroll::-webkit-scrollbar{display:none;}
.dpb .panel-pill{display:inline-flex;align-items:center;justify-content:center;border:1px solid transparent;background:transparent;padding:8px 18px;border-radius:9999px;font-size:14px;font-weight:600;color:#334155;cursor:pointer;transition:background-color 0.18s ease,border-color 0.18s ease,color 0.18s ease;gap:5px;flex-shrink:0;white-space:nowrap;}
.dpb .panel-pill:hover{background:#dcefee;color:#06202f;}
.dpb .panel-pill.active{background:linear-gradient(180deg,#e4fbbd 0%,#d3f498 55%,#c3ea80 100%);color:#06202f;border-color:#b7e26e;font-weight:700;box-shadow:0 3px 10px rgba(3,21,38,0.10),inset 0 1px 0 rgba(255,255,255,0.75);}
.dpb .panel-pill.active:hover{background:linear-gradient(180deg,#eefdd2 0%,#def8ab 100%);color:#06202f;}
.dpb .panel-pill-actions{display:none;align-items:center;gap:3px;margin-left:2px;}
.dpb .panel-pill.active .panel-pill-actions,.dpb .panel-pill:hover .panel-pill-actions{display:inline-flex;}
.dpb .panel-pill-label{background:transparent;border:none;font-weight:inherit;font-size:inherit;color:inherit;cursor:pointer;white-space:nowrap;}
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
@media (prefers-reduced-motion: reduce){.dpb *,.dpb *::before,.dpb *::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}}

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
   ✅ PREVIEW PANEL — 1440px WIDESCREEN EDITORIAL CLASSIC
   ================================================== */
.dpb .preview-wrap{max-width:1440px;margin:0 auto;padding:24px 32px 48px;width:100%;}
.dpb .preview-controls-row{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:18px;}
.dpb .preview-toolbar{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-bottom:0;flex-wrap:wrap;}
.dpb .preview-toolbar-label{font-size:13px;font-weight:700;color:#527180;margin-right:2px;white-space:nowrap;}
.dpb .toolbar-pill-btn{display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:11px;border:1px solid rgba(6,32,47,0.12);background:#ffffff;color:#06202f;font-size:13.8px;font-weight:700;font-family:"Tiro Bangla",'Noto Sans Bengali',Georgia,serif;cursor:pointer;transition:all 0.16s ease;white-space:nowrap;box-shadow:0 2px 6px rgba(3,21,38,0.04);}
.dpb .toolbar-pill-btn:hover{border-color:#07547b;color:#07547b;background:#f5fbfa;transform:translateY(-1px);}
.dpb .toolbar-pill-btn.is-fb{border-color:#bfdbfe;background:#eff6ff;color:#1d4ed8;}
.dpb .toolbar-pill-btn.is-fb:hover{border-color:#1877f2;background:#1877f2;color:#ffffff;}
/* ==================================================
   ✅ EDITORIAL CLASSIC BOARD (1440px Clean 3-Column + Custom SVG Icons)
   ================================================== */
.dpb .poster-page{background:transparent;border-radius:0;overflow:visible;box-shadow:none;border:none;}
.dpb .poster-header{background:transparent;padding:4px 0 14px;color:#06202f;display:flex;align-items:flex-end;justify-content:space-between;gap:14px;flex-wrap:wrap;text-align:left;}
.dpb .poster-header-copy{display:flex;flex-direction:column;gap:3px;}
.dpb .poster-header h1{color:#06202f;font-size:clamp(28px,2.5vw,36px);font-weight:700;letter-spacing:0;font-family:var(--heading, "Tiro Bangla", 'Noto Sans Bengali', Georgia, serif);line-height:1.26;}
.dpb .poster-header-sub{font-size:15.5px;color:#436270;font-weight:500;}
.dpb .poster-header-badge{display:inline-flex;align-items:center;gap:8px;background:#ffffff;border:1px solid rgba(6,32,47,0.12);color:#06202f;padding:6px 15px;border-radius:9999px;font-size:14.5px;font-weight:700;white-space:nowrap;box-shadow:0 4px 12px rgba(3,21,38,0.05);}
.dpb .poster-live-dot{width:8px;height:8px;border-radius:50%;background:#84cc16;box-shadow:0 0 0 4px rgba(132,204,22,0.24);flex-shrink:0;}

.dpb .dept-filter-bar{display:flex;align-items:center;gap:8px;padding:0 0 22px;background:transparent;border-bottom:none;flex-wrap:wrap;}
.dpb .dept-filter-pill{display:inline-flex;align-items:center;gap:7px;padding:7px 14px;border-radius:11px;border:1px solid transparent;background:#dcefee;color:#06202f;font-size:14px;font-weight:700;cursor:pointer;white-space:nowrap;flex-shrink:0;transition:background-color 0.16s ease,border-color 0.16s ease,color 0.16s ease;}
.dpb .dept-filter-pill svg{color:#07547b;flex-shrink:0;}
.dpb .dept-filter-pill:hover{background:#cde7e5;color:#06202f;}
.dpb .dept-filter-pill.active{background:linear-gradient(180deg,#e4fbbd 0%,#d3f498 55%,#c3ea80 100%);border-color:#b7e26e;color:#06202f;box-shadow:0 3px 10px rgba(3,21,38,0.08);}
.dpb .dept-filter-pill.active svg{color:#06202f;}

.dpb .poster-body{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px;padding:0;align-items:start;text-align:left;}
.dpb .poster-body.is-single-dept{grid-template-columns:1fr;}
.dpb .poster-column{display:flex;flex-direction:column;gap:20px;min-width:0;}
.dpb .poster-end-line{display:none;}
.dpb .dept-single-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));}
.dpb .dept-single-grid .doctor-entry{border-right:1px solid #EEF3F6;border-bottom:1px solid #EEF3F6;}
@media (max-width:1100px){.dpb .poster-body{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;}.dpb .dept-single-grid{grid-template-columns:repeat(2,minmax(0,1fr));}}
@media (max-width:768px){.dpb .poster-body{grid-template-columns:1fr;gap:14px;padding:0;}.dpb .dept-single-grid{grid-template-columns:1fr;}.dpb .dept-single-grid .doctor-entry{border-right:none;}.dpb .poster-header{padding:2px 0 12px;}.dpb .poster-header h1{font-size:24px;}}

/* Editorial Classic Clean White Department Card + Color-Psychology Custom SVG Icon Badge */
.dpb .dept-block{margin-bottom:0;display:block;width:100%;background:#ffffff;border-radius:20px;border:1px solid rgba(6,32,47,0.08);border-top:3.5px solid var(--dept-psy,#07547b);overflow:hidden;box-shadow:0 8px 26px rgba(3,21,38,0.042);}
.dpb .dept-header-wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;background:#ffffff;border-bottom:1px solid rgba(6,32,47,0.08);color:#06202f;margin-bottom:0;}
.dpb .dept-header-left{display:flex;align-items:center;gap:13px;min-width:0;flex:1;}
.dpb .dept-icon-box{width:46px;height:46px;background:var(--dept-psy-bg,linear-gradient(135deg,#052e47,#07547b));border:none;border-radius:14px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;color:#ffffff;box-shadow:0 8px 18px -5px var(--dept-psy-shadow,rgba(7,84,123,0.36));}
.dpb .dept-ribbon{flex:1;margin:0;padding:0;background:transparent;color:#06202f;font-family:var(--heading, "Tiro Bangla", 'Noto Sans Bengali', Georgia, serif);font-weight:700;font-size:19.5px;line-height:1.28;letter-spacing:normal;clip-path:none;min-height:auto;display:flex;align-items:center;}
.dpb .dept-count-badge{font-size:13.2px;font-weight:700;color:var(--dept-psy,#07547b);background:var(--dept-psy-soft,#eef8f7);border:1px solid var(--dept-psy-border,rgba(6,32,47,0.10));padding:4px 12px;border-radius:9999px;white-space:nowrap;flex-shrink:0;}

/* ==================================================
   ✅ DOCTOR ENTRY (Design 12 Clean Row Inside Group Card)
   ================================================== */
.dpb .doctor-entry{margin-bottom:0;padding:14px 15px;border-left-width:0;border-left-style:solid;border-bottom:1px solid #EEF3F6;background:#ffffff;text-align:left;transition:background-color 0.16s ease;}
.dpb .doctor-entry:hover{background:#FAFDFD;}
.dpb .dept-block .doctor-entry:last-child{border-bottom:none;margin-bottom:0;}
.dpb .doctor-name{color:#06202f;font-family:inherit;font-weight:700;font-size:21px;line-height:1.35;margin:0 0 4px;}
.dpb .doctor-quals{color:#3f6271;font-size:14.5px;line-height:1.52;white-space:pre-line;}
.dpb .doctor-specialty{color:#07547b;font-weight:700;font-size:16px;white-space:pre-line;margin-top:4px;line-height:1.45;}
.dpb .doctor-workplace{color:#527180;font-size:14px;line-height:1.48;white-space:pre-line;margin-top:2px;}
.dpb .doctor-time-slots{margin-top:9px;display:flex;flex-direction:row;flex-wrap:wrap;justify-content:flex-start;align-items:center;gap:6px;}
.dpb .doctor-time-slot-item{background:#eef8f7;border:1px solid #bde3e0;padding:4px 12px;border-radius:10px;font-size:14.2px;color:#07547b;font-weight:700;display:inline-block;width:fit-content;}
.dpb .doctor-time-label{font-weight:700;color:#06202f;font-size:14.2px;margin-right:2px;white-space:nowrap;}
.dpb .empty-dept-note{font-size:13.5px;color:#6b7280;font-style:italic;}

/* ==================================================
   ✅ 24/7 HELP & HOME SAMPLE FILL CARD (Desktop Shortest Column)
   ================================================== */
.dpb .panel-help-fill-card{background:linear-gradient(155deg,#031526 0%,#07547b 100%);color:#ffffff;border-radius:18px;padding:16px 15px;border:1px solid rgba(88,189,209,0.34);box-shadow:0 14px 30px rgba(3,21,38,0.20);display:flex;flex-direction:column;gap:9px;text-align:left;}
.dpb .panel-help-pill{display:inline-flex;align-items:center;gap:6px;width:fit-content;background:rgba(211,244,152,0.16);border:1px solid rgba(211,244,152,0.42);color:#d3f498;font-size:13px;font-weight:700;padding:3px 11px;border-radius:9999px;}
.dpb .panel-help-title{color:#ffffff;font-size:19.5px;font-weight:700;line-height:1.34;margin:0;}
.dpb .panel-help-desc{font-size:14.5px;color:#cfe6ea;line-height:1.58;margin:0;}
.dpb .panel-help-actions{display:flex;flex-direction:column;gap:7px;margin-top:2px;}
.dpb .panel-help-btn-main{display:flex;align-items:center;justify-content:space-between;gap:8px;background:linear-gradient(180deg,#e4fbbd 0%,#d3f498 100%);color:#06202f !important;text-decoration:none;padding:9px 12px;border-radius:10px;font-size:14.2px;font-weight:800;transition:transform 0.16s ease,box-shadow 0.16s ease;box-shadow:0 4px 12px rgba(0,0,0,0.14);}
.dpb .panel-help-btn-main:hover{transform:translateY(-1px);box-shadow:0 6px 16px rgba(0,0,0,0.2);}
.dpb .panel-help-btn-sub{display:flex;align-items:center;justify-content:space-between;gap:8px;background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.24);color:#ffffff !important;text-decoration:none;padding:8px 12px;border-radius:10px;font-size:14.2px;font-weight:700;transition:background 0.16s ease;}
.dpb .panel-help-btn-sub:hover{background:rgba(255,255,255,0.2);}
.dpb .panel-help-btn-left{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;}
.dpb .panel-help-num{font-family:"Tiro Bangla",'Inter',Georgia,serif;font-weight:700;white-space:nowrap;}
.dpb .panel-help-link{display:inline-flex;align-items:center;gap:4px;margin-top:2px;font-size:13.8px;font-weight:700;color:#d3f498 !important;text-decoration:none;min-height:28px;}
.dpb .panel-help-link:hover{text-decoration:underline;color:#ffffff !important;}
.dpb .panel-help-mobile-wrap{display:none;padding:0 12px 14px;}
@media (max-width:768px){.dpb .panel-help-fill-card.is-desktop-col{display:none;}.dpb .panel-help-mobile-wrap{display:block;}}

/* ==================================================
   ✅ "সিরিয়াল নিন" (Deep Ocean) + "প্রোফাইল" Side-by-Side Row
   ================================================== */
.dpb .doctor-entry-actions{display:flex;align-items:stretch;gap:7px;margin-top:12px;width:100%;}
.dpb .serial-booking-button{display:flex;align-items:center;justify-content:center;gap:6px;flex:1.85;min-width:0;margin-top:0;padding:10px 12px;background:#06202f;color:#eef8f7 !important;font-size:15.2px;font-weight:700;font-family:"Tiro Bangla",'Noto Sans Bengali',Georgia,serif;text-decoration:none;border:none;border-radius:11px;cursor:pointer;transition:all 0.22s ease;box-shadow:0 4px 12px rgba(6,32,47,0.20);letter-spacing:0;position:relative;overflow:hidden;box-sizing:border-box;white-space:nowrap;}
.dpb .serial-booking-button::before{content:'';position:absolute;top:0;left:-100%;width:100%;height:100%;background:linear-gradient(90deg,transparent,rgba(211,244,152,0.22),transparent);transition:left 0.5s ease;}
.dpb .serial-booking-button:hover::before{left:100%;}
.dpb .serial-booking-button:hover{background:#07547b;transform:translateY(-1px);box-shadow:0 6px 18px rgba(7,84,123,0.34);}
.dpb .serial-booking-button:active{transform:translateY(0);box-shadow:0 3px 10px rgba(7,84,123,0.28);}
.dpb .serial-booking-button:focus-visible{outline:3px solid rgba(211,244,152,0.65);outline-offset:2px;}
.dpb .serial-booking-button .btn-icon-left{flex-shrink:0;color:#d3f498;transition:transform 0.2s ease;}
.dpb .serial-booking-button .btn-icon-right{flex-shrink:0;color:#d3f498;transition:transform 0.25s ease;}
.dpb .serial-booking-button:hover .btn-icon-right{transform:translateX(3px);}
.dpb .serial-booking-button:hover .btn-icon-left{transform:scale(1.05);}
.dpb .doctor-profile-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;flex:0 0 auto;padding:10px 10px;border-radius:11px;border:1.5px solid rgba(6,32,47,0.18);background:#ffffff;color:#06202f !important;font-size:14.2px;font-weight:700;font-family:"Tiro Bangla",'Noto Sans Bengali',Georgia,serif;text-decoration:none;white-space:nowrap;transition:all 0.16s ease;box-sizing:border-box;}
.dpb .doctor-profile-btn:hover{background:#eef8f7;border-color:#07547b;color:#07547b !important;transform:translateY(-1px);}
@media (max-width: 480px) {
  .dpb .serial-booking-button{padding:11px 12px;font-size:15.5px;border-radius:10px;gap:6px;}
  .dpb .doctor-profile-btn{padding:11px 12px;font-size:14.5px;border-radius:10px;}
}

/* ==================================================
   ✅ POSTER FOOTER (Modern, Clickable, Mobile-first)
   ================================================== */
.dpb .poster-footer{display:flex;flex-direction:column;align-items:center;gap:16px;background:linear-gradient(180deg,#eef8f7 0%,#e0f1ef 100%);padding:22px 18px 16px;border-top:3px solid #07547b;text-align:center;}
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
.dpb .footer-phone-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:10px 18px;border-radius:10px;background:#06202f;color:#eef8f7;font-weight:700;font-size:16px;text-decoration:none;box-shadow:0 4px 12px rgba(6,32,47,0.22);transition:transform 0.15s,background 0.15s;}
.dpb .footer-phone-btn:hover{background:#07547b;transform:translateY(-1px);}
.dpb .footer-social-box{flex-direction:row;flex-wrap:wrap;justify-content:center;gap:10px;padding-top:12px;border-top:1px solid #cbd5e1;}
.dpb .footer-social-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:10px 16px;border-radius:10px;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;transition:transform 0.15s,opacity 0.15s;}
.dpb .footer-social-btn:hover{opacity:0.92;transform:translateY(-1px);}
.dpb .footer-social-btn.btn-facebook{background:#155dc1;box-shadow:0 4px 12px rgba(21,93,193,0.24);}
.dpb .footer-social-btn.btn-youtube{background:#c40000;box-shadow:0 4px 12px rgba(196,0,0,0.22);}
.dpb .footer-seo-nav{width:100%;max-width:780px;padding-top:12px;border-top:1px solid #cbd5e1;display:flex;flex-direction:column;align-items:center;gap:8px;}
.dpb .footer-seo-title{font-size:13px;font-weight:700;color:#1e3a5f;}
.dpb .footer-seo-links{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;}
.dpb .footer-seo-link{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;background:#ffffff;border:1px solid #cbd5e1;color:#1e3a5f;font-size:12px;font-weight:600;text-decoration:none;transition:border-color 0.15s,color 0.15s,background 0.15s;}
.dpb .footer-seo-link:hover{border-color:#1c5fa8;color:#1c5fa8;background:#eff6ff;}
.dpb .footer-copyright{display:inline-flex;align-items:center;justify-content:center;gap:6px;width:100%;padding-top:12px;border-top:1px solid #cbd5e1;font-size:12.5px;font-weight:600;color:#334155;}
.dpb .hospital-name{font-size:19px;font-weight:800;color:#1c5fa8;letter-spacing:0;}
.dpb .hospital-subtitle{font-size:20.5px;color:#555;font-weight:600;letter-spacing:0;}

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
@media (max-width: 1440px) {
  .dpb .desktop-phone-pill{display:none;}
}

@media (max-width: 1260px) {
  .dpb .topbar-inner{padding:8px 12px;gap:8px;}
  .dpb .hospital-brand-wordmark{height:35px;max-width:146px;}
  .dpb .hospital-brand-name{font-size:15.5px;}
  .dpb .hospital-brand-sub{display:none;}
  .dpb .hospital-brand-logo{width:38px;height:38px;}
  .dpb .pill-nav-link{padding:0 7px;font-size:13px;}
  .dpb .header-btn{padding:0 10px;font-size:13px;gap:4px;}
}

/* ==================================================
   ✅ RESPONSIVE — Tablet & Mobile (<= 1120px) Native App Shell
   Prevents right-edge overflow on 1024px iPads & compact laptops
   ================================================== */
@media (max-width: 1120px) {
  /* Bottom clearance so content never hides behind fixed 5-tab bar */
  .dpb{padding-bottom:calc(82px + env(safe-area-inset-bottom, 0px));}
  /* Show mobile call pill, mobile role icon & 5-tab bottom bar */
  .dpb .mobile-call-pill{display:inline-flex;}
  .dpb .mobile-auth-icon-btn{display:inline-flex;}
  .dpb .desktop-only-bell{display:none !important;}
  .dpb .mobile-app-bottom-nav{display:grid;}
  /* Hide desktop center pill & desktop actions */
  .dpb .topbar-center-pill,.dpb .topbar-actions{display:none;}
  /* Compact native-app header */
  .dpb .topbar{top:0;padding:0;}
  .dpb .topbar-inner{padding:10px 14px;gap:10px;border-radius:0;}
  .dpb .hospital-brand{flex-shrink:1;}
  .dpb .hospital-brand-wordmark{height:34px;max-width:155px;}
  .dpb .hospital-brand-name{font-size:15.5px;}
  .dpb .hospital-brand-sub{display:block;font-size:10.5px;}
  .dpb .hospital-brand-logo{width:38px;height:38px;}
  .dpb .preview-wrap{padding:16px 16px 32px;}
}

@media (max-width: 640px) {
  .dpb .topbar{top:0;padding:0;}
  .dpb .topbar-inner{padding:9px 12px;gap:8px;border-radius:0;}
  .dpb .hospital-brand-name{font-size:15px;}
  .dpb .hospital-brand-logo{width:36px;height:36px;}
  .dpb .panel-switcher{padding:12px 6px 6px;justify-content:center;}
  .dpb .panel-switcher-scroll{display:flex;flex-wrap:wrap;justify-content:center;padding:5px;gap:4px;width:100%;border-radius:18px;overflow-x:visible;}
  .dpb .panel-pill{font-size:12.5px;padding:6px 11px;flex-shrink:0;}
  .dpb .panel-pill-label{font-size:12.5px;white-space:nowrap;}
  .dpb .panel-pill-icon{font-size:10px;padding:1px 4px;}
  .dpb .panel-add-btn{padding:7px 10px;font-size:12px;flex-shrink:0;}
  .dpb .dept-filter-bar{padding:10px 12px;gap:6px;flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;}
  .dpb .dept-filter-bar::-webkit-scrollbar{display:none;}
  .dpb .edit-panel{padding:12px;gap:12px;}
  .dpb .panel-section{padding:14px;}
  .dpb .doctor-row{flex-wrap:wrap;align-items:flex-start;}
  .dpb .doctor-row-specialty{max-width:100%;white-space:normal;}
  .dpb .preview-wrap{padding:12px 12px 24px;}
  .dpb .preview-controls-row{gap:10px;margin-bottom:12px;}
  .dpb .panel-switcher{width:100%;justify-content:center;}
  .dpb .preview-toolbar{gap:6px;justify-content:flex-start;}
  .dpb .toolbar-pill-btn{padding:5px 11px;font-size:12px;}
  .dpb .poster-header{padding:4px 0 12px;}
  .dpb .poster-header h1{font-size:22px;line-height:1.3;}
  .dpb .poster-header-sub{font-size:13px;}
  .dpb .poster-header-badge{font-size:12.5px;padding:4px 11px;}
  .dpb .dept-filter-bar{padding:0 0 14px;gap:6px;flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;}
  .dpb .dept-filter-bar::-webkit-scrollbar{display:none;}
  .dpb .dept-ribbon{font-size:17.5px;}
  .dpb .dept-icon-box{width:42px;height:42px;border-radius:12px;}
  .dpb .doctor-entry{padding:14px 14px;}
  .dpb .doctor-name{font-size:19px;line-height:1.32;}
  .dpb .doctor-quals{font-size:13.5px;line-height:1.5;margin-top:3px;}
  .dpb .doctor-specialty{font-size:14.5px;line-height:1.45;margin-top:4px;}
  .dpb .doctor-workplace{font-size:13px;line-height:1.48;margin-top:2px;}
  .dpb .doctor-time-slot-item{font-size:13px;padding:4px 12px;max-width:100%;}
  .dpb .doctor-time-label{font-size:13px;}
  .dpb .poster-footer{padding:18px 14px 14px;gap:14px;}
  .dpb .footer-phone-btn{font-size:14.5px;padding:9px 14px;}
  .dpb .footer-social-btn{font-size:13px;padding:9px 14px;}
}

@media (max-width: 420px) {
  .dpb .topbar-inner{padding:9px 10px;gap:6px;}
  .dpb .hospital-brand{gap:7px;}
  .dpb .hospital-brand-wordmark{height:30px;max-width:142px;}
  .dpb .hospital-brand-name{font-size:14px;}
  .dpb .hospital-brand-sub{font-size:10px;}
  .dpb .hospital-brand-logo{width:34px;height:34px;}
  .dpb .topbar-right{gap:6px;}
  .dpb .mobile-call-pill{padding:6px 9px;font-size:11.5px;gap:4px;}
  .dpb .mobile-auth-icon-btn{width:34px;height:34px;}
  .dpb .mobile-menu-btn{width:38px;height:38px;}
  .dpb .mobile-sheet-grid{gap:7px;}
  .dpb .mobile-sheet-tile{padding:10px 9px;font-size:12.5px;gap:6px;}
  .dpb .mobile-action-btn{padding:10px 8px;font-size:12px;gap:4px;}
  .dpb .panel-pill{font-size:12px;padding:5px 10px;}
  .dpb .panel-pill-label{font-size:12px;}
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
  .doctor-entry-actions,
  .serial-booking-button,
  .doctor-profile-btn,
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
    display: block !important;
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
    background: #ffffff !important;
    box-shadow: none !important;
    border: none !important;
    border-radius: 0 !important;
    width: 100% !important;
    height: 284mm !important;
    max-height: 286mm !important;
    display: flex !important;
    flex-direction: column !important;
    overflow: hidden !important;
  }

  .dpb .poster-header {
    background: #1B5A99 !important;
    color: #ffffff !important;
    display: block !important;
    text-align: center !important;
    padding: calc(10px * var(--ps, 1)) calc(14px * var(--ps, 1)) !important;
    flex-shrink: 0 !important;
  }
  .dpb .poster-header h1 {
    color: #ffffff !important;
    font-size: calc(21px * var(--ps, 1)) !important;
    line-height: 1.2 !important;
  }

  .dpb .poster-body {
    flex: 1 1 auto !important;
    display: grid !important;
    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
    gap: calc(12px * var(--ps, 1)) !important;
    padding: calc(10px * var(--ps, 1)) calc(8px * var(--ps, 1)) !important;
    align-items: start !important;
  }

  .dpb .poster-column {
    display: flex !important;
    flex-direction: column !important;
    gap: calc(9px * var(--ps, 1)) !important;
    min-width: 0 !important;
  }

  .dpb .dept-block {
    background: transparent !important;
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    overflow: visible !important;
    break-inside: auto !important;
    page-break-inside: auto !important;
    margin-bottom: 0 !important;
  }

  .dpb .dept-header-wrap {
    background: transparent !important;
    border-bottom: none !important;
    padding: 0 !important;
    margin-bottom: calc(5px * var(--ps, 1)) !important;
    break-after: avoid !important;
    page-break-after: avoid !important;
  }
  .dpb .dept-header-left {
    gap: 0 !important;
  }
  .dpb .dept-icon-box {
    background: #ffffff !important;
    color: var(--dept-solid, #1B5A99) !important;
    border: 2px solid var(--dept-solid, #1B5A99) !important;
    width: calc(25px * var(--ps, 1)) !important;
    height: calc(25px * var(--ps, 1)) !important;
    border-radius: calc(6px * var(--ps, 1)) !important;
    position: relative !important;
    z-index: 2 !important;
  }
  .dpb .dept-icon-box svg {
    width: calc(14.5px * var(--ps, 1)) !important;
    height: calc(14.5px * var(--ps, 1)) !important;
  }
  .dpb .dept-ribbon {
    background: var(--dept-solid, #1B5A99) !important;
    color: #ffffff !important;
    margin: 0 0 0 -10px !important;
    clip-path: polygon(0 0,94% 0,100% 50%,94% 100%,0 100%) !important;
    font-size: calc(13.4px * var(--ps, 1)) !important;
    padding: calc(3.5px * var(--ps, 1)) calc(10px * var(--ps, 1)) calc(3.5px * var(--ps, 1)) calc(16px * var(--ps, 1)) !important;
    min-height: calc(25px * var(--ps, 1)) !important;
  }

  .dpb .doctor-entry {
    margin-bottom: calc(6px * var(--ps, 1)) !important;
    padding: 0 0 0 calc(7.5px * var(--ps, 1)) !important;
    background: transparent !important;
    border-top: none !important;
    border-right: none !important;
    border-bottom: none !important;
    border-left-style: solid !important;
    border-left-width: calc(2.8px * var(--ps, 1)) !important;
    border-left-color: var(--dept-solid, #1B5A99) !important;
    border-radius: 0 !important;
    break-inside: avoid !important;
    page-break-inside: avoid !important;
  }
  .dpb .dept-block .doctor-entry:last-child {
    margin-bottom: 0 !important;
  }
  .dpb .doctor-name {
    color: #1B5A99 !important;
    font-size: calc(15.2px * var(--ps, 1)) !important;
    line-height: 1.2 !important;
    margin-bottom: calc(1.2px * var(--ps, 1)) !important;
  }
  .dpb .doctor-quals {
    color: #1A1A1A !important;
    font-size: calc(10.2px * var(--ps, 1)) !important;
    line-height: 1.28 !important;
  }
  .dpb .doctor-specialty {
    color: #8B2878 !important;
    font-size: calc(11.4px * var(--ps, 1)) !important;
    line-height: 1.22 !important;
    margin-top: calc(1.4px * var(--ps, 1)) !important;
  }
  .dpb .doctor-workplace {
    color: #262626 !important;
    font-size: calc(10px * var(--ps, 1)) !important;
    line-height: 1.24 !important;
    margin-top: calc(1px * var(--ps, 1)) !important;
  }
  .dpb .doctor-time-slots {
    margin-top: calc(3.5px * var(--ps, 1)) !important;
    gap: calc(2px * var(--ps, 1)) !important;
  }
  .dpb .doctor-time-slot-item {
    background: #FDF2C8 !important;
    border: none !important;
    color: #6B3F06 !important;
    font-size: calc(10.4px * var(--ps, 1)) !important;
    padding: calc(2.2px * var(--ps, 1)) calc(9.5px * var(--ps, 1)) !important;
    border-radius: 999px !important;
  }
  .dpb .doctor-time-label {
    color: #6B3F06 !important;
    font-size: calc(10.4px * var(--ps, 1)) !important;
  }

  .dpb .poster-end-line {
    display: block !important;
    width: 100% !important;
    height: 0 !important;
    margin-top: auto !important;
    border-bottom: 3.5px solid #1B5A99 !important;
    flex-shrink: 0 !important;
  }

  .dpb * {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    color-adjust: exact !important;
  }
}

/* ==================================================
   ✅ OFFSCREEN A4 MEASUREMENT CLONE (Exact 200mm = 756px width, mirrors @media print)
   ================================================== */
.dpb-print-measure-host {
  position: fixed !important;
  top: 0 !important;
  left: -10000px !important;
  width: 756px !important;
  pointer-events: none !important;
  visibility: hidden !important;
  z-index: -1 !important;
  background: #ffffff !important;
}
.dpb-print-measure-host .no-print,
.dpb-print-measure-host .doctor-entry-actions,
.dpb-print-measure-host .serial-booking-button,
.dpb-print-measure-host .doctor-profile-btn,
.dpb-print-measure-host .doctor-profile-link-wrap,
.dpb-print-measure-host .poster-footer,
.dpb-print-measure-host .footer-map-section,
.dpb-print-measure-host .footer-map-embed {
  display: none !important;
}
.dpb-print-measure-host .poster-page {
  width: 756px !important;
  height: auto !important;
  min-height: 0 !important;
  background: #ffffff !important;
  box-shadow: none !important;
  border: none !important;
  border-radius: 0 !important;
  display: flex !important;
  flex-direction: column !important;
  overflow: visible !important;
}
.dpb-print-measure-host .poster-header {
  display: block !important;
  text-align: center !important;
  padding: calc(10px * var(--ps, 1)) calc(14px * var(--ps, 1)) !important;
  flex-shrink: 0 !important;
}
.dpb-print-measure-host .poster-header h1 {
  font-size: calc(21px * var(--ps, 1)) !important;
  line-height: 1.2 !important;
}
.dpb-print-measure-host .poster-body {
  display: grid !important;
  grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
  gap: calc(12px * var(--ps, 1)) !important;
  padding: calc(10px * var(--ps, 1)) calc(8px * var(--ps, 1)) !important;
  align-items: start !important;
}
.dpb-print-measure-host .poster-column {
  display: flex !important;
  flex-direction: column !important;
  gap: calc(9px * var(--ps, 1)) !important;
  min-width: 0 !important;
}
.dpb-print-measure-host .dept-block {
  background: transparent !important;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  overflow: visible !important;
  margin-bottom: 0 !important;
}
.dpb-print-measure-host .dept-header-wrap {
  background: transparent !important;
  padding: 0 !important;
  margin-bottom: calc(5px * var(--ps, 1)) !important;
}
.dpb-print-measure-host .dept-header-left {
  gap: 0 !important;
}
.dpb-print-measure-host .dept-icon-box {
  width: calc(25px * var(--ps, 1)) !important;
  height: calc(25px * var(--ps, 1)) !important;
  border-radius: calc(6px * var(--ps, 1)) !important;
}
.dpb-print-measure-host .dept-icon-box svg {
  width: calc(14.5px * var(--ps, 1)) !important;
  height: calc(14.5px * var(--ps, 1)) !important;
}
.dpb-print-measure-host .dept-ribbon {
  font-size: calc(13.4px * var(--ps, 1)) !important;
  padding: calc(3.5px * var(--ps, 1)) calc(10px * var(--ps, 1)) calc(3.5px * var(--ps, 1)) calc(16px * var(--ps, 1)) !important;
  min-height: calc(25px * var(--ps, 1)) !important;
}
.dpb-print-measure-host .doctor-entry {
  margin-bottom: calc(6px * var(--ps, 1)) !important;
  padding: 0 0 0 calc(7.5px * var(--ps, 1)) !important;
  background: transparent !important;
  border-top: none !important;
  border-right: none !important;
  border-bottom: none !important;
  border-left-style: solid !important;
  border-left-width: calc(2.8px * var(--ps, 1)) !important;
  border-radius: 0 !important;
}
.dpb-print-measure-host .dept-block .doctor-entry:last-child {
  margin-bottom: 0 !important;
}
.dpb-print-measure-host .doctor-name {
  font-size: calc(15.2px * var(--ps, 1)) !important;
  line-height: 1.2 !important;
  margin-bottom: calc(1.2px * var(--ps, 1)) !important;
}
.dpb-print-measure-host .doctor-quals {
  font-size: calc(10.2px * var(--ps, 1)) !important;
  line-height: 1.28 !important;
}
.dpb-print-measure-host .doctor-specialty {
  font-size: calc(11.4px * var(--ps, 1)) !important;
  line-height: 1.22 !important;
  margin-top: calc(1.4px * var(--ps, 1)) !important;
}
.dpb-print-measure-host .doctor-workplace {
  font-size: calc(10px * var(--ps, 1)) !important;
  line-height: 1.24 !important;
  margin-top: calc(1px * var(--ps, 1)) !important;
}
.dpb-print-measure-host .doctor-time-slots {
  margin-top: calc(3.5px * var(--ps, 1)) !important;
  gap: calc(2px * var(--ps, 1)) !important;
}
.dpb-print-measure-host .doctor-time-slot-item {
  font-size: calc(10.4px * var(--ps, 1)) !important;
  padding: calc(2.2px * var(--ps, 1)) calc(9.5px * var(--ps, 1)) !important;
  border-radius: 999px !important;
}
.dpb-print-measure-host .doctor-time-label {
  font-size: calc(10.4px * var(--ps, 1)) !important;
}
.dpb-print-measure-host .poster-end-line {
  display: block !important;
  width: 100% !important;
  height: 0 !important;
  border-bottom: 3.5px solid #1B5A99 !important;
  flex-shrink: 0 !important;
}

/* ==================================================
   ✅ PNG / PDF POSTER EXPORT MODE (Proportional Exact A4 Fit · 960×1358 = 1.27× 756px)
   ================================================== */
body.generating-poster .dpb .no-print,
body.generating-poster .dpb .doctor-entry-actions,
body.generating-poster .dpb .serial-booking-button,
body.generating-poster .dpb .doctor-profile-btn,
body.generating-poster .dpb .doctor-profile-link-wrap,
body.generating-poster .dpb .poster-footer,
body.generating-poster .dpb .footer-map-section,
body.generating-poster .dpb .footer-map-embed {
  display: none !important;
}

body.generating-poster #dpb-print-area {
  width: 960px !important;
  max-width: 960px !important;
  min-height: 1358px !important;
  display: flex !important;
  flex-direction: column !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  border: none !important;
}

body.generating-poster .dpb .poster-page {
  background: #ffffff !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  border: none !important;
}

body.generating-poster .dpb .poster-header {
  background: #1B5A99 !important;
  color: #ffffff !important;
  display: block !important;
  text-align: center !important;
  padding: calc(12.7px * var(--ps, 1)) calc(17.8px * var(--ps, 1)) !important;
  flex-shrink: 0 !important;
}
body.generating-poster .dpb .poster-header h1 {
  color: #ffffff !important;
  font-size: calc(26.7px * var(--ps, 1)) !important;
  line-height: 1.2 !important;
}

body.generating-poster .dpb .poster-body {
  flex: 1 0 auto !important;
  display: grid !important;
  grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
  gap: calc(15.2px * var(--ps, 1)) !important;
  padding: calc(12.7px * var(--ps, 1)) calc(10.2px * var(--ps, 1)) !important;
  align-items: start !important;
}

body.generating-poster .dpb .poster-column {
  display: flex !important;
  flex-direction: column !important;
  gap: calc(11.4px * var(--ps, 1)) !important;
  min-width: 0 !important;
}

body.generating-poster .dpb .dept-block {
  background: transparent !important;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  overflow: visible !important;
}

body.generating-poster .dpb .dept-header-wrap {
  background: transparent !important;
  border-bottom: none !important;
  padding: 0 !important;
  margin-bottom: calc(6.3px * var(--ps, 1)) !important;
}
body.generating-poster .dpb .dept-header-left {
  gap: 0 !important;
}
body.generating-poster .dpb .dept-ribbon {
  color: #ffffff !important;
  margin: 0 0 0 -12px !important;
  clip-path: polygon(0 0,94% 0,100% 50%,94% 100%,0 100%) !important;
  font-size: calc(17px * var(--ps, 1)) !important;
  padding: calc(4.4px * var(--ps, 1)) calc(12.7px * var(--ps, 1)) calc(4.4px * var(--ps, 1)) calc(20px * var(--ps, 1)) !important;
  min-height: calc(31.8px * var(--ps, 1)) !important;
}
body.generating-poster .dpb .dept-icon-box {
  background: #ffffff !important;
  border-width: 2px !important;
  border-style: solid !important;
  position: relative !important;
  z-index: 2 !important;
  width: calc(31.8px * var(--ps, 1)) !important;
  height: calc(31.8px * var(--ps, 1)) !important;
  border-radius: calc(7.6px * var(--ps, 1)) !important;
}
body.generating-poster .dpb .dept-icon-box svg {
  width: calc(18.4px * var(--ps, 1)) !important;
  height: calc(18.4px * var(--ps, 1)) !important;
}
body.generating-poster .dpb .doctor-entry {
  margin-bottom: calc(7.6px * var(--ps, 1)) !important;
  padding: 0 0 0 calc(9.5px * var(--ps, 1)) !important;
  background: transparent !important;
  border-top: none !important;
  border-right: none !important;
  border-bottom: none !important;
  border-left-style: solid !important;
  border-left-width: calc(3.5px * var(--ps, 1)) !important;
  border-radius: 0 !important;
}
body.generating-poster .dpb .dept-block .doctor-entry:last-child {
  margin-bottom: 0 !important;
}
body.generating-poster .dpb .doctor-name {
  color: #1B5A99 !important;
  font-size: calc(19.3px * var(--ps, 1)) !important;
  line-height: 1.2 !important;
}
body.generating-poster .dpb .doctor-quals {
  color: #1A1A1A !important;
  font-size: calc(13px * var(--ps, 1)) !important;
  line-height: 1.28 !important;
}
body.generating-poster .dpb .doctor-specialty {
  color: #8B2878 !important;
  font-size: calc(14.5px * var(--ps, 1)) !important;
  line-height: 1.22 !important;
}
body.generating-poster .dpb .doctor-workplace {
  color: #262626 !important;
  font-size: calc(12.7px * var(--ps, 1)) !important;
  line-height: 1.24 !important;
}
body.generating-poster .dpb .doctor-time-slots {
  margin-top: calc(4.4px * var(--ps, 1)) !important;
}
body.generating-poster .dpb .doctor-time-slot-item {
  background: #FDF2C8 !important;
  border: none !important;
  color: #6B3F06 !important;
  font-size: calc(13.2px * var(--ps, 1)) !important;
  padding: calc(2.8px * var(--ps, 1)) calc(12px * var(--ps, 1)) !important;
}
body.generating-poster .dpb .doctor-time-label {
  color: #6B3F06 !important;
  font-size: calc(13.2px * var(--ps, 1)) !important;
}

body.generating-poster .dpb .poster-end-line {
  display: block !important;
  width: 100% !important;
  height: 5px !important;
  margin-top: auto !important;
  background: #1B5A99 !important;
  flex-shrink: 0 !important;
}
`;