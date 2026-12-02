import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  FileSearch,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-[calc(100vh-65px)] bg-gradient-to-b from-slate-50 via-white to-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" />
            Explainable &amp; Responsible AI Recruitment
          </div>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Smart Resume Screening &amp; ATS Evaluation for{' '}
            <span className="text-indigo-600">Candidates &amp; Recruiters</span>
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Candidates can estimate their ATS readiness immediately without signing in, or apply
            through verified recruiter job links. Recruiters get transparent skill matching,
            weighted scoring, and human-centered review workflows.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {/* Candidate / Job Seeker Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <FileSearch className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Login Optional for ATS Check
                </span>
              </div>

              <h2 className="mt-5 text-2xl font-bold text-slate-900">Candidate Portal</h2>
              <p className="mt-2 text-sm text-slate-600">
                Upload your PDF or DOCX resume and compare it with any job description to see
                matched skills, gaps, and actionable improvements—no account required.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Instant estimated ATS score without logging in</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>View shared recruiter job descriptions freely via job link</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                  <span>Sign in when applying to submit contact, education &amp; resume</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/candidate/ats-check"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                Check Resume ATS Score
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/apply/hireup-fullstack-java-react"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Sample Job Link
              </Link>
            </div>
          </div>

          {/* Recruiter Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Briefcase className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  Login Mandatory
                </span>
              </div>

              <h2 className="mt-5 text-2xl font-bold text-slate-900">Recruiter Portal</h2>
              <p className="mt-2 text-sm text-slate-600">
                Sign in to create job postings with custom criteria, generate unique shareable
                application links, and review applicants grouped by explainable match tiers.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                  <span>Create jobs with configurable 40/30/20/10 scoring weights &amp; extra fields</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                  <span>Auto-generate unique candidate application links</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                  <span>Group into Shortlisted, Needs Review &amp; Low Match with human review notes</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={user?.role === 'RECRUITER' ? '/recruiter/dashboard' : '/recruiter/login'}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                {user?.role === 'RECRUITER' ? 'Open Recruiter Dashboard' : 'Sign In as Recruiter'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Responsible AI Banner */}
        <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-900 p-6 text-slate-100">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" />
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Built for Responsible, Human-in-the-Loop Hiring
                </h3>
                <p className="mt-1 text-xs text-slate-300">
                  Scores never use sensitive personal characteristics, parser omissions are never
                  treated as proof a candidate lacks a skill, and recruiters always make the final
                  hiring decision.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
