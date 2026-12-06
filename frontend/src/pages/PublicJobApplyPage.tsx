import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  GraduationCap,
  Lock,
  MapPin,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { ResumeUploadBox } from '../components/ResumeUploadBox';
import { useAuth } from '../context/AuthContext';
import { applicationService, jobService } from '../services/platformService';
import { formatMinExperience } from '../utils/formatters';
import type { CandidateApplication, JobPosting } from '../types';

export function PublicJobApplyPage() {
  const { token } = useParams<{ token: string }>();
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [job, setJob] = useState<JobPosting | null>(null);
  const [loadingJob, setLoadingJob] = useState(true);
  const [jobError, setJobError] = useState('');

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [highestEducation, setHighestEducation] = useState("Bachelor's Degree (B.Tech / B.E / B.Sc)");
  const [fieldOfStudy, setFieldOfStudy] = useState('');
  const [institution, setInstitution] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState<number>(1);
  const [currentRole, setCurrentRole] = useState('');
  const [linkedinOrPortfolio, setLinkedinOrPortfolio] = useState('');
  const [skillsSummary, setSkillsSummary] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [extraResponses, setExtraResponses] = useState<Record<string, string>>({});
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedApplication, setSubmittedApplication] = useState<CandidateApplication | null>(
    null
  );

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.fullName);
      setEmail((prev) => prev || user.email);
    }
  }, [user]);

  useEffect(() => {
    if (!token) return;
    setLoadingJob(true);
    setJobError('');
    jobService
      .getPublicJobByToken(token)
      .then((data) => setJob(data))
      .catch((err) => setJobError(err instanceof Error ? err.message : 'Unable to load job.'))
      .finally(() => setLoadingJob(false));
  }, [token]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !job || !user) return;
    setSubmitError('');

    if (!resumeFile) {
      setSubmitError('Please upload your resume (PDF or DOCX) before submitting.');
      return;
    }

    for (const field of job.extraFields) {
      if (field.required && !extraResponses[field.id]?.trim()) {
        setSubmitError(`Please complete the required field: ${field.label}`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const saved = await applicationService.submitApplication(
        token,
        {
          fullName,
          email,
          phoneNumber,
          highestEducation,
          fieldOfStudy,
          institution,
          graduationYear,
          yearsOfExperience,
          currentRole,
          linkedinOrPortfolio,
          skillsSummary,
          coverNote,
          extraFieldResponses: extraResponses,
          resumeFile,
        },
        user
      );
      setSubmittedApplication(saved);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingJob) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-slate-500">
        Loading job details...
      </div>
    );
  }

  if (jobError || !job) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-rose-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">Job Link Unavailable</h1>
          <p className="mt-2 text-sm text-slate-600">{jobError || 'This job posting does not exist.'}</p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const isCandidateLoggedIn = isAuthenticated && user?.role === 'CANDIDATE';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Public Job Description — Freely visible without login & sticky on desktop */}
        <div className="space-y-6 lg:sticky lg:top-24 lg:col-span-6 lg:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-indigo-700">
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1">
                <Building2 className="h-3.5 w-3.5" />
                {job.companyName}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">
                {job.department}
              </span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">
                {job.employmentType}
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {job.title}
            </h1>

            <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-slate-400" />
                {job.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-slate-400" />
                {formatMinExperience(job.minExperienceYears)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Briefcase className="h-4 w-4 text-slate-400" />
                Posted by {job.recruiterName}
              </span>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-900">
                Job Description
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {job.description}
              </p>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-900">
                Required Skills
              </h2>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {job.requiredSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              {job.preferredSkills.length > 0 && (
                <>
                  <h3 className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Preferred Skills
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {job.preferredSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wide text-slate-900">
                <GraduationCap className="h-4 w-4 text-indigo-600" />
                Education Criteria
              </h2>
              <p className="mt-1.5 text-sm text-slate-700">{job.educationCriteria}</p>
            </div>

            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Transparency: This role evaluates applications using configurable weights (
                {job.scoringWeights.requiredSkillMatch}% skills,{' '}
                {job.scoringWeights.semanticSimilarity}% semantic fit,{' '}
                {job.scoringWeights.relevantExperience}% experience,{' '}
                {job.scoringWeights.qualifications}% education) to assist human recruiters. Data
                retention window: {job.retentionDays} days.
              </span>
            </div>
          </div>
        </div>

        {/* Application Section — Applying requires Candidate Login */}
        <div className="lg:col-span-6">
          {submittedApplication ? (
            <div className="rounded-2xl border border-emerald-200 bg-white p-8 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-2xl font-bold text-slate-900">
                Application Submitted!
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Thank you, <span className="font-semibold">{submittedApplication.fullName}</span>.
                Your resume (<span className="font-medium">{submittedApplication.resumeFileName}</span>)
                and profile details have been securely submitted to{' '}
                <span className="font-semibold">{job.companyName}</span> for human review.
              </p>

              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                <p>
                  <span className="font-semibold text-slate-800">Role:</span> {job.title}
                </p>
                <p className="mt-1">
                  <span className="font-semibold text-slate-800">Submitted:</span>{' '}
                  {new Date(submittedApplication.appliedAt).toLocaleString()}
                </p>
                <p className="mt-1">
                  <span className="font-semibold text-slate-800">Review Policy:</span> Recruiters
                  review all applications directly and make final hiring decisions.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/candidate/applications"
                  className="inline-flex items-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  View My Applications
                </Link>
                <Link
                  to="/candidate/ats-check"
                  className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Try Free ATS Check
                </Link>
              </div>
            </div>
          ) : !isCandidateLoggedIn ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Lock className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-900">
                Sign In Required to Apply
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                You can freely read the job description and criteria on the left. To submit an
                application with your contact details, education, and resume, please sign in or
                create a Candidate account.
              </p>

              {user?.role === 'RECRUITER' && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
                  You are currently signed in as a Recruiter ({user.email}). Sign out and sign in
                  with a Candidate account to apply to this job.
                </div>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                {user?.role === 'RECRUITER' ? (
                  <button
                    type="button"
                    onClick={async () => {
                      await logout();
                      navigate('/candidate/login', { state: { from: location.pathname } });
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
                  >
                    Switch to Candidate Login
                  </button>
                ) : (
                  <Link
                    to="/candidate/login"
                    state={{ from: location.pathname }}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
                  >
                    Sign In / Register to Apply
                  </Link>
                )}

                <Link
                  to="/candidate/ats-check"
                  className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Check ATS Score First (No Login)
                </Link>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleApply}
              className="space-y-5 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"
            >
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl font-bold text-slate-900">Apply for this Position</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Signed in as <span className="font-semibold text-slate-700">{user.email}</span>.
                  Complete each section below and upload your resume.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600">
                <span className="rounded-md bg-indigo-50 px-2 py-0.5">01</span>
                Personal &amp; Contact Details
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Years of Experience *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={45}
                    step={0.5}
                    value={yearsOfExperience}
                    onChange={(e) => setYearsOfExperience(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 border-t border-slate-100 pt-4 text-xs font-bold uppercase tracking-wider text-indigo-600">
                <span className="rounded-md bg-indigo-50 px-2 py-0.5">02</span>
                Education Background
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Highest Education / Degree *
                  </label>
                  <select
                    value={highestEducation}
                    onChange={(e) => setHighestEducation(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="Bachelor's Degree (B.Tech / B.E / B.Sc)">
                      Bachelor&apos;s Degree (B.Tech / B.E / B.Sc)
                    </option>
                    <option value="Master's Degree (M.Tech / M.Sc / MCA)">
                      Master&apos;s Degree (M.Tech / M.Sc / MCA)
                    </option>
                    <option value="MBA / Postgraduate Diploma">MBA / Postgraduate Diploma</option>
                    <option value="PhD / Doctorate">PhD / Doctorate</option>
                    <option value="Diploma / Bootcamp / Other">Diploma / Bootcamp / Other</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Field of Study / Major *
                  </label>
                  <input
                    type="text"
                    required
                    value={fieldOfStudy}
                    onChange={(e) => setFieldOfStudy(e.target.value)}
                    placeholder="Computer Science"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Institution / University *
                  </label>
                  <input
                    type="text"
                    required
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="NIT / State University"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Graduation Year *
                  </label>
                  <input
                    type="text"
                    required
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(e.target.value)}
                    placeholder="2024"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 border-t border-slate-100 pt-4 text-xs font-bold uppercase tracking-wider text-indigo-600">
                <span className="rounded-md bg-indigo-50 px-2 py-0.5">03</span>
                Experience &amp; Skills
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Current / Latest Role
                  </label>
                  <input
                    type="text"
                    value={currentRole}
                    onChange={(e) => setCurrentRole(e.target.value)}
                    placeholder="Software Engineer"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    LinkedIn / GitHub / Portfolio
                  </label>
                  <input
                    type="url"
                    value={linkedinOrPortfolio}
                    onChange={(e) => setLinkedinOrPortfolio(e.target.value)}
                    placeholder="https://github.com/username"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Key Skills (comma-separated) *
                </label>
                <input
                  type="text"
                  required
                  value={skillsSummary}
                  onChange={(e) => setSkillsSummary(e.target.value)}
                  placeholder="Java, Spring Boot, React, TypeScript, PostgreSQL"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              {job.extraFields.length > 0 && (
                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                    Additional Recruiter Questions
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {job.extraFields.map((field) => (
                      <div key={field.id}>
                        <label className="mb-1 block text-xs font-medium text-slate-700">
                          {field.label} {field.required ? '*' : ''}
                        </label>
                        {field.type === 'select' && field.options ? (
                          <select
                            required={field.required}
                            value={extraResponses[field.id] ?? ''}
                            onChange={(e) =>
                              setExtraResponses((prev) => ({
                                ...prev,
                                [field.id]: e.target.value,
                              }))
                            }
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                          >
                            <option value="">Select an option...</option>
                            {field.options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type={field.type === 'number' ? 'number' : field.type === 'url' ? 'url' : 'text'}
                            required={field.required}
                            placeholder={field.placeholder || ''}
                            value={extraResponses[field.id] ?? ''}
                            onChange={(e) =>
                              setExtraResponses((prev) => ({
                                ...prev,
                                [field.id]: e.target.value,
                              }))
                            }
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 border-t border-slate-100 pt-4 text-xs font-bold uppercase tracking-wider text-indigo-600">
                <span className="rounded-md bg-indigo-50 px-2 py-0.5">04</span>
                Resume &amp; Supporting Note
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Relevant Projects / Cover Note
                </label>
                <textarea
                  rows={3}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Briefly highlight relevant projects, certifications, or experience..."
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <ResumeUploadBox
                file={resumeFile}
                onFileSelect={setResumeFile}
                label="Upload Resume (PDF or DOCX) *"
              />

              {submitError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Submitting & Evaluating...' : 'Submit Application'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
