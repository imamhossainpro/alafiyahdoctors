// src/App.jsx
import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import AnalyticsTracker from './components/AnalyticsTracker';
const ChatbotWidget = lazy(() => import('./components/ChatbotWidget'));
import PWAInstallBanner from './components/PWAInstallBanner';
import ProtectedRoute from './components/ProtectedRoute';

const DoctorPanelBuilder = lazy(() => import('./doctor-panel-builder'));
const QueueDisplay = lazy(() => import('./components/QueueDisplay'));
const NotFoundPage = lazy(() => import('./components/NotFoundPage'));
const CheckIn = lazy(() => import('./components/CheckIn'));
const BookingSuccess = lazy(() => import('./components/BookingSuccess'));
const PatientDashboard = lazy(() => import('./components/patient/PatientDashboard'));
const AddMobilePage = lazy(() => import('./components/AddMobilePage'));
const UserProfile = lazy(() => import('./components/UserProfile'));
const DoctorDashboard = lazy(() => import('./components/DoctorDashboard'));

// ✅ NEW: Public All Doctors directory, Department SEO Landing & Shareable SEO Doctor Profile
const AllDoctorsPage = lazy(() => import('./AllDoctorsPage'));
const DoctorProfilePage = lazy(() => import('./components/DoctorProfilePage'));
const DepartmentLandingPage = lazy(() => import('./components/DepartmentLandingPage'));

// ✅ NEW: Chatbot Training Page (Admin)
const TrainChatbot = lazy(() => import('./components/admin/TrainChatbot'));

const Loader = () => (
  <div style={{
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    height: '100vh', fontSize: '18px', color: '#64748b',
    fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif",
  }}>
    <span>লোড হচ্ছে...</span>
  </div>
);

function App() {
  return (
    <>
      <AnalyticsTracker />
      <PWAInstallBanner />
      
      {/* 🤖 আল-আফিয়াহ বন্ধু — Lazy-loaded AI সহায়ক (প্রাথমিক লোড স্পিড অক্ষুণ্ণ রাখে) */}
      <Suspense fallback={null}>
        <ChatbotWidget />
      </Suspense>

      <Suspense fallback={<Loader />}>
        <Routes>
          {/* ===== Public Routes ===== */}
          <Route path="/" element={<DoctorPanelBuilder />} />
          <Route path="/login" element={<DoctorPanelBuilder />} />
          <Route path="/booking/:doctorId" element={<DoctorPanelBuilder />} />
          <Route path="/booking" element={<DoctorPanelBuilder />} />

          {/* ✅ NEW: Public All Doctors directory, Department SEO Landing & Shareable SEO Doctor Profile */}
          <Route path="/all-doctors" element={<AllDoctorsPage />} />
          <Route path="/department/:slug" element={<DepartmentLandingPage />} />
          <Route path="/dr/:doctorId" element={<DoctorProfilePage />} />

          <Route path="/booking-success/:appointmentId" element={<BookingSuccess />} />

          {/* ===== Admin/Editor routes ===== */}
          <Route path="/doctors" element={<DoctorPanelBuilder />} />
          <Route path="/edit" element={<DoctorPanelBuilder />} />
          <Route path="/dashboard" element={<DoctorPanelBuilder />} />
          <Route path="/admin" element={<DoctorPanelBuilder />} />
          
          {/* ✅ Chatbot Training Route (Admin Protected) */}
          <Route
            path="/admin/train-chatbot"
            element={
              <ProtectedRoute requiredRole="admin">
                <TrainChatbot />
              </ProtectedRoute>
            }
          />

          <Route path="/mou" element={<DoctorPanelBuilder />} />
          <Route path="/mou/:mouId" element={<DoctorPanelBuilder />} />

          {/* ===== Display ===== */}
          <Route path="/display" element={<QueueDisplay />} />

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