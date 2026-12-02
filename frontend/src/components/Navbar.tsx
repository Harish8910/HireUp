import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Briefcase, CheckCircle2, FileSearch, LogOut, Sparkles, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { USE_MOCK_API } from '../services/platformService';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-slate-900">HireUp</span>
              <span className="ml-2 hidden rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700 sm:inline-block">
                ATS &amp; Screening
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <Link
              to="/candidate/ats-check"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive('/candidate/ats-check')
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <FileSearch className="h-4 w-4" />
              Free ATS Check
            </Link>

            {user?.role === 'CANDIDATE' && (
              <Link
                to="/candidate/applications"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive('/candidate/applications')
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                My Applications
              </Link>
            )}

            <Link
              to={user?.role === 'RECRUITER' ? '/recruiter/dashboard' : '/recruiter/login'}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive('/recruiter')
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Briefcase className="h-4 w-4" />
              Recruiter Portal
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {USE_MOCK_API && (
            <span
              title="Interactive browser preview mode until Spring Boot + FastAPI services are connected"
              className="hidden rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 lg:inline-block"
            >
              Preview Mode
            </span>
          )}

          {isAuthenticated && user ? (
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-slate-900">{user.fullName}</p>
                <p className="text-xs text-slate-500">
                  {user.role === 'RECRUITER'
                    ? `Recruiter${user.companyName ? ` · ${user.companyName}` : ''}`
                    : 'Candidate Account'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/candidate/login"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <UserCheck className="h-4 w-4" />
                Candidate Login
              </Link>
              <Link
                to="/recruiter/login"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
              >
                Recruiter Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
