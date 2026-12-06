import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, FileText, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { applicationService } from '../services/platformService';
import type { CandidateApplication } from '../types';

export function CandidateApplicationsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<CandidateApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    applicationService
      .listMyApplications(user.id)
      .then(setApplications)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load applications.'))
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="animate-fade-up mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Job Applications</h1>
          <p className="mt-1 text-sm text-slate-600">
            Track roles you have applied to with your HireUp candidate account.
          </p>
        </div>
        <Link
          to="/candidate/ats-check"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <Sparkles className="h-4 w-4" />
          Check Resume ATS Score
        </Link>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-10 text-center text-sm text-slate-500">Loading applications...</div>
      ) : applications.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Briefcase className="mx-auto h-10 w-10 text-slate-400" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900">No applications yet</h2>
          <p className="mt-1 text-sm text-slate-500">
            Open a recruiter&apos;s job application link to review the role and apply.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <h3 className="text-base font-semibold text-slate-900">{app.jobTitle}</h3>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5" />
                    {app.resumeFileName}
                  </span>
                  <span>Applied {new Date(app.appliedAt).toLocaleDateString()}</span>
                  <span>{app.highestEducation}</span>
                </div>
              </div>

              <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                Status: {app.hiringStatus.replace('_', ' ')}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
