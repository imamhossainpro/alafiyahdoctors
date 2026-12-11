// src/main.jsx
// ==================================================
// 🚀 Application Entry Point
// ==================================================
// ⚠️ React.StrictMode সরানো হয়েছে duplicate effect এড়াতে
//    (Meta Pixel, GA4 PageView)
// ==================================================
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { HospitalProvider } from './context/HospitalContext';
import { PermissionProvider } from './context/PermissionContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <HospitalProvider>
        <PermissionProvider>
          <App />
        </PermissionProvider>
      </HospitalProvider>
    </AuthProvider>
  </BrowserRouter>
);