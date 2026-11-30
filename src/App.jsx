import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect, lazy, Suspense } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { I18nProvider } from './i18n/I18nContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import CookieConsent from './components/CookieConsent';
import BottomTabBar from './components/BottomTabBar';
import { trackPageView } from './lib/analytics';

const Home = lazy(() => import('./pages/Home'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const FreelancerProfile = lazy(() => import('./pages/FreelancerProfile'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ProfileSettings = lazy(() => import('./pages/ProfileSettings'));
const CreateProject = lazy(() => import('./pages/CreateProject'));
const Messages = lazy(() => import('./pages/Messages'));
const Notifications = lazy(() => import('./pages/Notifications'));
const Jobs = lazy(() => import('./pages/Jobs'));
const JobDetail = lazy(() => import('./pages/JobDetail'));
const PostJob = lazy(() => import('./pages/PostJob'));
const Contracts = lazy(() => import('./pages/Contracts'));
const SearchResults = lazy(() => import('./pages/SearchResults'));
const HelpCenter = lazy(() => import('./pages/HelpCenter'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const Admin = lazy(() => import('./pages/Admin'));
const Services = lazy(() => import('./pages/Services'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'));
const ServiceForm = lazy(() => import('./pages/ServiceForm'));
const NotFound = lazy(() => import('./pages/NotFound'));

function LoadingSpinner() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

/** Counts each page view for the admin dashboard (our own database, no outside service). */
function PageTracker() {
  const { pathname } = useLocation();
  useEffect(() => { trackPageView(pathname); }, [pathname]);
  return null;
}

function App() {
  return (
    <BrowserRouter>
      <I18nProvider>
      <ThemeProvider>
      <AuthProvider>
        <ScrollToTop />
        <PageTracker />
        <div className="min-h-screen flex flex-col pb-[var(--tab-h)]">
          <Navbar />
          <main className="flex-1">
            <Suspense fallback={<LoadingSpinner />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/services" element={<Services />} />
                <Route path="/services/new" element={<ProtectedRoute><ServiceForm /></ProtectedRoute>} />
                <Route path="/services/:id" element={<ServiceDetail />} />
                <Route path="/services/:id/edit" element={<ProtectedRoute><ServiceForm /></ProtectedRoute>} />
                <Route path="/projects" element={<Navigate to="/services" replace />} />
                <Route path="/projects/:id" element={<ProjectDetail />} />
                <Route path="/people" element={<Navigate to="/services" replace />} />
                <Route path="/people/:id" element={<FreelancerProfile />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/verify-email" element={<VerifyEmail />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/dashboard/settings" element={<ProtectedRoute><ProfileSettings /></ProtectedRoute>} />
                <Route path="/dashboard/create" element={<ProtectedRoute><CreateProject /></ProtectedRoute>} />
                <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
                <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
                {/* Payments are off for now (see src/lib/features.js). Old links land on the dashboard. */}
                <Route path="/payments" element={<Navigate to="/dashboard" replace />} />
                <Route path="/jobs" element={<Jobs />} />
                <Route path="/jobs/new" element={<ProtectedRoute><PostJob /></ProtectedRoute>} />
                <Route path="/jobs/:id" element={<JobDetail />} />
                <Route path="/contracts" element={<ProtectedRoute><Contracts /></ProtectedRoute>} />
                <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
                <Route path="/search" element={<SearchResults />} />
                {/* Community, topics, blog and careers held sample content only. Old links land somewhere real. */}
                <Route path="/topics/:name" element={<Navigate to="/services" replace />} />
                <Route path="/community" element={<Navigate to="/services" replace />} />
                <Route path="/blog" element={<Navigate to="/help" replace />} />
                <Route path="/careers" element={<Navigate to="/help" replace />} />
                {/* Talents, Projects, About, How it works and Pricing were folded into
                    Services, profiles and Help. Old links still land somewhere real. */}
                <Route path="/how-it-works" element={<Navigate to="/help" replace />} />
                <Route path="/pricing" element={<Navigate to="/help" replace />} />
                <Route path="/help" element={<HelpCenter />} />
                <Route path="/about" element={<Navigate to="/help" replace />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
          <CookieConsent />
          <BottomTabBar />
        </div>
      </AuthProvider>
      </ThemeProvider>
      </I18nProvider>
    </BrowserRouter>
  );
}

export default App;
