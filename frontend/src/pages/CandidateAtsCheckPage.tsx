import React, { useState } from 'react';
import { CheckCircle2, FileText, Lightbulb, Printer, ShieldAlert, Sparkles } from 'lucide-react';
import { ResumeUploadBox } from '../components/ResumeUploadBox';
import { ScoreBreakdownCard } from '../components/ScoreBreakdownCard';
import { useAuth } from '../context/AuthContext';
import { candidateService } from '../services/platformService';
import type { AtsCheckResult } from '../types';

export function CandidateAtsCheckPage() {
  const { user } = useAuth();
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jobDescriptionText, setJobDescriptionText] = useState('');
  const [jobDescriptionFile, setJobDescriptionFile] = useState<File | null>(null);
  const [declaredSkills, setDeclaredSkills] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState<number>(2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<AtsCheckResult | null>(null);

  const hasJd = Boolean(jobDescriptionText.trim() || jobDescriptionFile);
  const currentStep = result ? 3 : resumeFile && hasJd ? 2 : resumeFile ? 2 : 1;

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!resumeFile) {
      setError('Please upload your resume in PDF or DOCX format.');
      return;
    }

    if (!hasJd) {
      setError('Please paste a job description or upload a job description file.');
      return;
    }

    setLoading(true);
    try {
      const response = await candidateService.checkAtsScore({
        resumeFile,
        jobDescriptionText,
        jobDescriptionFile,
        declaredSkills,
        yearsOfExperience,
      });
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to evaluate resume right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Sparkles className="h-3.5 w-3.5" />
            {user ? `Signed in as ${user.fullName}` : 'No Login Required · Instant Self-Check'}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
            Candidate ATS Resume Checker
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Compare your resume against any job description to estimate keyword alignment,
            semantic fit, and areas where clarifying your real project experience can help.
          </p>
        </div>

        {result && (
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
          >
            <Printer className="h-4 w-4 text-slate-500" />
            Print / Save Report
          </button>
        )}
      </div>

      {/* 3-Step Visual Flow Bar */}
      <div className="no-print mb-8 grid grid-cols-3 gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-2xs">
        {[
          { step: 1, label: 'Upload Resume (PDF/DOCX)', done: Boolean(resumeFile) },
          { step: 2, label: 'Add Target Job Description', done: hasJd },
          { step: 3, label: 'Review Explainable ATS Report', done: Boolean(result) },
        ].map((item) => {
          const active = currentStep === item.step;
          return (
            <div
              key={item.step}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
                item.done
                  ? 'bg-emerald-50 text-emerald-800'
                  : active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-50 text-slate-500'
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                  item.done
                    ? 'bg-emerald-600 text-white'
                    : active
                      ? 'bg-white text-slate-900'
                      : 'bg-slate-200 text-slate-600'
                }`}
              >
                {item.done ? <CheckCircle2 className="h-3.5 w-3.5" /> : item.step}
              </span>
              <span className="truncate">{item.label}</span>
            </div>
          );
        })}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleAnalyze}
          className="no-print space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5"
        >
          <ResumeUploadBox file={resumeFile} onFileSelect={setResumeFile} />

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Job Description
            </label>
            <textarea
              rows={7}
              value={jobDescriptionText}
              onChange={(e) => setJobDescriptionText(e.target.value)}
              placeholder="Paste the target job description (responsibilities, required skills, experience, qualifications)..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              Or upload a Job Description file (optional: .txt, .pdf, .docx)
            </label>
            <input
              type="file"
              accept=".txt,.pdf,.docx"
              onChange={(e) => setJobDescriptionFile(e.target.files?.[0] ?? null)}
              className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-slate-200 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-300"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Years of Experience (Optional)
              </label>
              <input
                type="number"
                min={0}
                max={40}
                step={0.5}
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Key Skills Highlight (Optional)
              </label>
              <input
                type="text"
                value={declaredSkills}
                onChange={(e) => setDeclaredSkills(e.target.value)}
                placeholder="e.g., Java, React, SQL"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            {loading ? 'Analyzing Resume...' : 'Estimate ATS Compatibility'}
          </button>

          <p className="text-[11px] leading-relaxed text-slate-500">
            Note: Only include skills you genuinely possess. This estimate is for self-review and
            is not a universal score used by every employer or ATS.
          </p>
        </form>

        <div className="space-y-5 lg:col-span-7">
          {result ? (
            <>
              <ScoreBreakdownCard
                title="Estimated ATS Compatibility Report"
                breakdown={result.scoreBreakdown}
                matchCategory={result.matchCategory}
                matchedSkills={result.matchedSkills}
                missingSkills={result.missingSkills}
              />

              {/* Parsed Resume Snapshot */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <FileText className="h-4 w-4 text-indigo-600" />
                    What the Parser Extracted
                  </h3>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                    Parser Confidence: {result.parsedResume.parserConfidence}
                  </span>
                </div>
                <div className="mt-3 grid gap-4 text-xs text-slate-600 sm:grid-cols-2">
                  <div>
                    <p className="font-semibold text-slate-800">Detected Skills</p>
                    <p className="mt-1">
                      {result.parsedResume.extractedSkills.join(', ') || 'None detected'}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">Estimated Experience</p>
                    <p className="mt-1">{result.parsedResume.estimatedYearsExperience} years</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <Lightbulb className="h-5 w-5 text-amber-500" />
                  Responsible Improvement Suggestions
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
                  {result.suggestions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {result.parsedResume.extractionWarnings.length > 0 && (
                  <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                    {result.parsedResume.extractionWarnings.join(' ')}
                  </div>
                )}

                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                  <span>{result.responsibleDisclaimer}</span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex h-full min-h-[400px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <Sparkles className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">
                Your ATS Evaluation Will Appear Here
              </h3>
              <p className="mt-2 max-w-md text-sm text-slate-500">
                Upload a PDF or DOCX resume and provide a job description on the left to inspect
                weighted skill coverage, semantic similarity, and resume clarity tips.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
