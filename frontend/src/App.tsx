import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { AuthPage } from './pages/AuthPage';
import { CandidateApplicationsPage } from './pages/CandidateApplicationsPage';
import { CandidateAtsCheckPage } from './pages/CandidateAtsCheckPage';
import { LandingPage } from './pages/LandingPage';
import { PublicJobApplyPage } from './pages/PublicJobApplyPage';
import { RecruiterDashboardPage } from './pages/RecruiterDashboardPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-50 text-slate-900">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<LandingPage />} />

              {/* Candidate Portal — ATS check requires NO login; applying requires login */}
              <Route path="/candidate/ats-check" element={<CandidateAtsCheckPage />} />
              <Route path="/candidate/login" element={<AuthPage role="CANDIDATE" />} />
              <Route
                path="/candidate/applications"
                element={
                  <ProtectedRoute requiredRole="CANDIDATE">
                    <CandidateApplicationsPage />
                  </ProtectedRoute>
                }
              />

              {/* Unique Job Link — Job description freely viewable; Apply requires login */}
              <Route path="/apply/:token" element={<PublicJobApplyPage />} />

              {/* Recruiter Portal — Login mandatory */}
              <Route path="/recruiter/login" element={<AuthPage role="RECRUITER" />} />
              <Route
                path="/recruiter/dashboard"
                element={
                  <ProtectedRoute requiredRole="RECRUITER">
                    <RecruiterDashboardPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
