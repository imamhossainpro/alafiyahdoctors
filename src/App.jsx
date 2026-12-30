// src/App.jsx
import { Component, lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import AnalyticsTracker from './components/AnalyticsTracker';

// ✅ Safe lazy wrapper for non-critical floating widgets (never crashes main app on 404 deploy race)
const safeWidgetLazy = (importer) =>
  lazy(() =>
    importer()
      .then((mod) => (mod && mod.default ? mod : { default: () => null }))
      .catch(() => ({ default: () => null }))
  );

class SilentWidgetBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

const ChatbotWidget = safeWidgetLazy(() => import('./components/ChatbotWidget'));
const PWAInstallBanner = safeWidgetLazy(() => import('./components/PWAInstallBanner'));
const EcgHeartbeatCursor = safeWidgetLazy(() => import('./components/ui/EcgHeartbeatCursor'));
import DoctorPanelBuilder from './doctor-panel-builder';
import { AppShellSkeleton } from './components/ui/SkeletonScreens';
const NotFoundPage = lazy(() => import('./components/NotFoundPage'));
const CheckIn = lazy(() => import('./components/CheckIn'));
const BookingSuccess = lazy(() => import('./components/BookingSuccess'));
const PatientDashboard = lazy(() => import('./components/patient/PatientDashboard'));
const AddMobilePage = lazy(() => import('./components/AddMobilePage'));
const UserProfile = lazy(() => import('./components/UserProfile'));
const DoctorDashboard = lazy(() => import('./components/DoctorDashboard'));

// ✅ NEW: Public All Doctors directory, Department SEO Landing, Diagnostics & Shareable SEO Doctor Profile
const AllDoctorsPage = lazy(() => import('./AllDoctorsPage'));
const DoctorProfilePage = lazy(() => import('./components/DoctorProfilePage'));
const DepartmentLandingPage = lazy(() => import('./components/DepartmentLandingPage'));
const DiagnosticsPage = lazy(() => import('./components/diagnostics/DiagnosticsPage'));
const DiagnosticDetailPage = lazy(() => import('./components/diagnostics/DiagnosticDetailPage'));
const TestDirectoryPage = lazy(() => import('./components/diagnostics/TestDirectoryPage'));
const HealthPackagesPage = lazy(() => import('./components/diagnostics/HealthPackagesPage'));
const OnlineReportsPage = lazy(() => import('./components/diagnostics/OnlineReportsPage'));
const HealthBlogPage = lazy(() => import('./components/diagnostics/HealthBlogPage'));
const HealthBlogDetailPage = lazy(() => import('./components/diagnostics/HealthBlogDetailPage'));
const HospitalServicesPage = lazy(() => import('./components/diagnostics/HospitalServicesPage'));
const SurgeryPage = lazy(() => import('./components/diagnostics/SurgeryPage'));
const PhysiotherapyHijamaPage = lazy(() => import('./components/diagnostics/PhysiotherapyHijamaPage'));
const PharmacyPage = lazy(() => import('./components/diagnostics/PharmacyPage'));
const PatientReviewsPage = lazy(() => import('./components/diagnostics/PatientReviewsPage'));
const PregnancyCareApp = lazy(() => import('./components/pregnancy/PregnancyCareApp'));
const PregnancyCalculatorPage = lazy(() => import('./components/diagnostics/PregnancyCalculatorPage'));
const FeedbackBoosterPage = lazy(() => import('./components/FeedbackBoosterPage'));
const HealthCalculatorsPage = lazy(() => import('./components/diagnostics/HealthCalculatorsPage'));
const TestDetailPage = lazy(() => import('./components/diagnostics/TestDetailPage'));
const LocalAreaPage = lazy(() => import('./components/diagnostics/LocalAreaPage'));
const SymptomGuidePage = lazy(() => import('./components/diagnostics/SymptomGuidePage'));
const HomeSamplePage = lazy(() => import('./components/diagnostics/HomeSamplePage'));
const PublicCampaignForm = lazy(() => import('./components/PublicCampaignForm'));
const PrivacyPolicyPage = lazy(() => import('./components/legal/PrivacyPolicyPage'));
const DataDeletionPage = lazy(() => import('./components/legal/DataDeletionPage'));

const Loader = () => <AppShellSkeleton />;

function App() {
  const { pathname } = useLocation();
  const isPregnancyCareRoute = pathname.startsWith('/pregnancy-care');
  const [deferredReady, setDeferredReady] = useState(false);

  // Defer non-critical floating widgets (Chatbot + PWA banner) until first user interaction
  // so initial homepage FCP/LCP/TBT remain ultra-fast.
  useEffect(() => {
    let done = false;
    const events = ['pointerdown', 'keydown', 'scroll', 'touchstart', 'mousemove', 'click'];
    const activate = () => {
      if (done) return;
      done = true;
      events.forEach((ev) => {
        window.removeEventListener(ev, activate);
      });
      setDeferredReady(true);
    };

    events.forEach((ev) => {
      window.addEventListener(ev, activate, { once: true, passive: true });
    });

    return () => {
      events.forEach((ev) => {
        window.removeEventListener(ev, activate);
      });
    };
  }, []);

  return (
    <>
      <AnalyticsTracker />
      {deferredReady && !isPregnancyCareRoute && (
        <SilentWidgetBoundary>
          <Suspense fallback={null}>
            <PWAInstallBanner />
            <EcgHeartbeatCursor />
            {/* 🤖 আল-আফিয়াহ বন্ধু — Lazy-loaded AI সহায়ক (প্রাথমিক লোড স্পিড অক্ষুণ্ণ রাখে) */}
            <ChatbotWidget />
          </Suspense>
        </SilentWidgetBoundary>
      )}

      <Suspense fallback={<Loader />}>
        <Routes>
          {/* ===== Public Routes ===== */}
          <Route path="/" element={<DoctorPanelBuilder />} />
          <Route path="/login" element={<DoctorPanelBuilder />} />
          <Route path="/booking/:doctorId" element={<DoctorPanelBuilder />} />
          <Route path="/booking" element={<DoctorPanelBuilder />} />

          {/* ✅ NEW: Public All Doctors directory, Department SEO Landing, Diagnostics & Shareable SEO Doctor Profile */}
          <Route path="/all-doctors" element={<AllDoctorsPage />} />
          <Route path="/department/:slug" element={<DepartmentLandingPage />} />
          <Route path="/dr/:doctorId" element={<DoctorProfilePage />} />
          <Route path="/diagnostics" element={<DiagnosticsPage />} />
          <Route path="/diagnostics/:slug" element={<DiagnosticDetailPage />} />
          <Route path="/tests" element={<TestDirectoryPage />} />
          <Route path="/test/:slug" element={<TestDetailPage />} />
          <Route path="/chattogram/:areaSlug" element={<LocalAreaPage />} />
          <Route path="/symptoms" element={<SymptomGuidePage />} />
          <Route path="/symptoms/:slug" element={<SymptomGuidePage />} />
          <Route path="/home-sample-collection" element={<HomeSamplePage />} />
          <Route path="/packages" element={<HealthPackagesPage />} />
          <Route path="/reports" element={<OnlineReportsPage />} />
          <Route path="/blog" element={<HealthBlogPage />} />
          <Route path="/blog/:slug" element={<HealthBlogDetailPage />} />
          <Route path="/services" element={<HospitalServicesPage />} />
          <Route path="/surgery" element={<SurgeryPage />} />
          <Route path="/physiotherapy-hijama" element={<PhysiotherapyHijamaPage />} />
          <Route path="/pharmacy" element={<PharmacyPage />} />
          <Route path="/reviews" element={<PatientReviewsPage />} />
          <Route path="/feedback" element={<FeedbackBoosterPage />} />
          <Route path="/feedback/:appointmentId" element={<FeedbackBoosterPage />} />
          <Route path="/pregnancy-care" element={<PregnancyCareApp />} />
          <Route path="/pregnancy-calculator" element={<PregnancyCalculatorPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/pregnancy-care/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/data-deletion" element={<DataDeletionPage />} />
          <Route path="/pregnancy-care/data-deletion" element={<DataDeletionPage />} />
          <Route path="/health-tools" element={<HealthCalculatorsPage />} />
          <Route path="/camp/:campaignId" element={<PublicCampaignForm mode="general" />} />
          <Route path="/blood-camp/:campaignId" element={<PublicCampaignForm mode="blood" />} />

          <Route path="/booking-success/:appointmentId" element={<BookingSuccess />} />

          {/* ===== Admin/Editor routes ===== */}
          <Route path="/doctors" element={<DoctorPanelBuilder />} />
          <Route path="/edit" element={<DoctorPanelBuilder />} />
          <Route path="/dashboard" element={<DoctorPanelBuilder />} />
          <Route path="/dashboard/*" element={<DoctorPanelBuilder />} />
          <Route path="/admin" element={<DoctorPanelBuilder />} />

          <Route path="/mou" element={<DoctorPanelBuilder />} />
          <Route path="/mou/:mouId" element={<DoctorPanelBuilder />} />

          {/* ===== Patient Routes ===== */}
          <Route path="/my-bookings" element={<PatientDashboard />} />
          <Route path="/add-mobile" element={<AddMobilePage />} />
          <Route path="/profile" element={<UserProfile />} />

          {/* ===== Doctor Dashboard ===== */}
          <Route path="/doctor" element={<DoctorDashboard />} />
          <Route path="/doctor/:tab" element={<DoctorDashboard />} />

          {/* ===== Check-in ===== */}
          <Route path="/checkin/:appointmentId" element={<CheckIn />} />

          {/* ===== 404 ===== */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default App;