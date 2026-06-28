import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';

import HomePage from './pages/HomePage';
import CampaignsPage from './pages/CampaignsPage';
import CampaignDetailPage from './pages/CampaignDetailPage';
import AboutPage from './pages/AboutPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import ProfilePage from './pages/ProfilePage';
import NotificationsPage from './pages/NotificationsPage';
import VerifyCertificatePage from './pages/VerifyCertificatePage';

import AdminOverview, { AdminUsers, AdminCampaigns, AdminCategories, AdminReports } from './pages/dashboard/AdminDashboard';
import OrganizerOverview, { OrganizerCampaigns, CreateCampaign } from './pages/dashboard/OrganizerDashboard';
import EditCampaignPage from './pages/dashboard/EditCampaignPage';
import VolunteerOverview, { VolunteerCampaigns, VolunteerCertificates, VolunteerHistory } from './pages/dashboard/VolunteerDashboard';
import DonorOverview, { DonorHistory } from './pages/dashboard/DonorDashboard';

const Layout = ({ children }) => (
  <div className="flex flex-col min-h-screen">
    <Navbar />
    <main className="flex-1">{children}</main>
    <Footer />
  </div>
);

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/campaigns" element={<CampaignsPage />} />
              <Route path="/campaigns/:id" element={<CampaignDetailPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
              <Route path="/verify-certificate" element={<VerifyCertificatePage />} />

              {/* Protected Routes */}
              <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
              <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />

              {/* Admin Dashboard */}
              <Route path="/dashboard/admin" element={<ProtectedRoute roles={['admin']}><AdminOverview /></ProtectedRoute>} />
              <Route path="/dashboard/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />
              <Route path="/dashboard/admin/campaigns" element={<ProtectedRoute roles={['admin']}><AdminCampaigns /></ProtectedRoute>} />
              <Route path="/dashboard/admin/categories" element={<ProtectedRoute roles={['admin']}><AdminCategories /></ProtectedRoute>} />
              <Route path="/dashboard/admin/reports" element={<ProtectedRoute roles={['admin']}><AdminReports /></ProtectedRoute>} />

              {/* Organizer Dashboard */}
              <Route path="/dashboard/organizer" element={<ProtectedRoute roles={['organizer', 'admin']}><OrganizerOverview /></ProtectedRoute>} />
              <Route path="/dashboard/organizer/campaigns" element={<ProtectedRoute roles={['organizer', 'admin']}><OrganizerCampaigns /></ProtectedRoute>} />
              <Route path="/dashboard/organizer/create" element={<ProtectedRoute roles={['organizer', 'admin']}><CreateCampaign /></ProtectedRoute>} />
              <Route path="/dashboard/organizer/edit/:id" element={<ProtectedRoute roles={['organizer', 'admin']}><EditCampaignPage /></ProtectedRoute>} />

              {/* Volunteer Dashboard */}
              <Route path="/dashboard/volunteer" element={<ProtectedRoute roles={['volunteer']}><VolunteerOverview /></ProtectedRoute>} />
              <Route path="/dashboard/volunteer/campaigns" element={<ProtectedRoute roles={['volunteer']}><VolunteerCampaigns /></ProtectedRoute>} />
              <Route path="/dashboard/volunteer/certificates" element={<ProtectedRoute roles={['volunteer']}><VolunteerCertificates /></ProtectedRoute>} />
              <Route path="/dashboard/volunteer/history" element={<ProtectedRoute roles={['volunteer']}><VolunteerHistory /></ProtectedRoute>} />

              {/* Donor Dashboard */}
              <Route path="/dashboard/donor" element={<ProtectedRoute roles={['donor']}><DonorOverview /></ProtectedRoute>} />
              <Route path="/dashboard/donor/history" element={<ProtectedRoute roles={['donor']}><DonorHistory /></ProtectedRoute>} />

              {/* 404 */}
              <Route path="*" element={
                <div className="text-center py-20">
                  <h1 className="text-4xl font-bold mb-4">404</h1>
                  <p className="text-gray-500">Page not found</p>
                </div>
              } />
            </Routes>
          </Layout>
          <ToastContainer position="top-right" autoClose={3000} theme="colored" />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
