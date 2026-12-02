import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Briefcase, Lock, Sparkles, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { USE_MOCK_API } from '../services/platformService';
import type { UserRole } from '../types';

interface AuthPageProps {
  role: UserRole;
}

export function AuthPage({ role }: AuthPageProps) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: string } | null)?.from;

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isRecruiter = role === 'RECRUITER';
  const defaultRedirect = isRecruiter ? '/recruiter/dashboard' : '/candidate/applications';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password, role);
      } else {
        if (!fullName.trim()) {
          throw new Error('Please enter your full name.');
        }
        await register({
          fullName,
          email,
          password,
          role,
          companyName: isRecruiter ? companyName : undefined,
        });
      }
      navigate(fromPath || defaultRedirect, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setMode('login');
    setError('');
    if (isRecruiter) {
      setEmail('recruiter@hireup.dev');
      setPassword('password123');
    } else {
      setEmail('candidate@hireup.dev');
      setPassword('password123');
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-65px)] items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="text-center">
          <div
            className={`mx-auto flex h-12 w-12 items-center justify-center rounded-xl ${
              isRecruiter ? 'bg-indigo-50 text-indigo-600' : 'bg-emerald-50 text-emerald-600'
            }`}
          >
            {isRecruiter ? <Briefcase className="h-6 w-6" /> : <UserCheck className="h-6 w-6" />}
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            {isRecruiter ? 'Recruiter Portal' : 'Candidate Account'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isRecruiter
              ? 'Sign in is mandatory to create jobs, generate links, and review applicants.'
              : fromPath
                ? 'Sign in or create an account to complete your job application.'
                : 'Sign in to track your submitted job applications.'}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isRecruiter ? 'Ananya Rao' : 'Aarav Mehta'}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              {isRecruiter && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Company / Organization
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="HireUp Labs"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              )}
            </>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isRecruiter ? 'recruiter@company.com' : 'you@example.com'}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition disabled:opacity-60 ${
              isRecruiter ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            <Lock className="h-4 w-4" />
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? `Sign In as ${isRecruiter ? 'Recruiter' : 'Candidate'}`
                : `Create ${isRecruiter ? 'Recruiter' : 'Candidate'} Account`}
          </button>
        </form>

        {USE_MOCK_API && (
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs text-slate-600">
                <p className="font-semibold text-slate-800">Demo Account (Preview Mode)</p>
                <p className="mt-0.5">
                  {isRecruiter ? 'recruiter@hireup.dev' : 'candidate@hireup.dev'} · password123
                </p>
              </div>
              <button
                type="button"
                onClick={fillDemo}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                Fill Demo
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
          {isRecruiter ? (
            <>
              Looking to check your resume?{' '}
              <Link to="/candidate/ats-check" className="font-semibold text-emerald-700 hover:underline">
                Try Free ATS Check
              </Link>
            </>
          ) : (
            <>
              Hiring for a role?{' '}
              <Link to="/recruiter/login" className="font-semibold text-indigo-700 hover:underline">
                Go to Recruiter Login
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
