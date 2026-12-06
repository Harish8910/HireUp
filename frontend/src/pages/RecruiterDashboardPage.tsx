import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Mail,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { ScoreBreakdownCard } from '../components/ScoreBreakdownCard';
import { useAuth } from '../context/AuthContext';
import { applicationService, jobService } from '../services/platformService';
import { formatExperienceYears, formatMinExperience } from '../utils/formatters';
import type {
  CandidateApplication,
  CreateJobPayload,
  HiringStatus,
  JobExtraField,
  JobPosting,
  MatchCategory,
} from '../types';

const HIRING_STATUS_OPTIONS: HiringStatus[] = [
  'NEW',
  'IN_REVIEW',
  'SHORTLISTED',
  'INTERVIEW',
  'OFFER',
  'REJECTED',
  'ARCHIVED',
];

export function RecruiterDashboardPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [applications, setApplications] = useState<CandidateApplication[]>([]);
  const [selectedAppId, setSelectedAppId] = useState<string>('');
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingApps, setLoadingApps] = useState(false);
  const [apiError, setApiError] = useState('');

  // Filters
  const [categoryTab, setCategoryTab] = useState<'ALL' | MatchCategory>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | HiringStatus>('ALL');
  const [minScoreFilter, setMinScoreFilter] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');

  // Review editor state
  const [editStatus, setEditStatus] = useState<HiringStatus>('NEW');
  const [editNotes, setEditNotes] = useState('');
  const [savingReview, setSavingReview] = useState(false);
  const [reviewSavedMsg, setReviewSavedMsg] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [downloadingResume, setDownloadingResume] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Create Job Modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [location, setLocation] = useState('Remote / Hybrid');
  const [employmentType, setEmploymentType] = useState<JobPosting['employmentType']>('Full-Time');
  const [description, setDescription] = useState('');
  const [requiredSkillsInput, setRequiredSkillsInput] = useState('');
  const [preferredSkillsInput, setPreferredSkillsInput] = useState('');
  const [minExp, setMinExp] = useState<number>(2);
  const [educationCriteria, setEducationCriteria] = useState(
    "Bachelor's degree in Computer Science or equivalent practical experience"
  );
  const [weightSkills, setWeightSkills] = useState(40);
  const [weightSemantic, setWeightSemantic] = useState(30);
  const [weightExperience, setWeightExperience] = useState(20);
  const [weightQualifications, setWeightQualifications] = useState(10);
  const [retentionDays, setRetentionDays] = useState(90);
  const [extraFields, setExtraFields] = useState<JobExtraField[]>([
    {
      id: 'notice_period',
      label: 'Notice Period / Availability',
      placeholder: 'e.g., Immediate / 30 days',
      required: true,
      type: 'text',
    },
  ]);
  const [newExtraLabel, setNewExtraLabel] = useState('');
  const [newExtraType, setNewExtraType] = useState<JobExtraField['type']>('text');
  const [newExtraOptions, setNewExtraOptions] = useState('');
  const [createJobError, setCreateJobError] = useState('');
  const [creatingJob, setCreatingJob] = useState(false);

  const loadJobs = async () => {
    setLoadingJobs(true);
    setApiError('');
    try {
      const list = await jobService.listRecruiterJobs();
      setJobs(list);
      if (list.length > 0 && !selectedJobId) {
        setSelectedJobId(list[0].id);
      }
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Unable to reach backend API.');
    } finally {
      setLoadingJobs(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    if (!selectedJobId) {
      setApplications([]);
      return;
    }
    setLoadingApps(true);
    applicationService
      .listApplicationsForJob(selectedJobId)
      .then((apps) => {
        setApplications(apps);
        setSelectedAppId(apps[0]?.id ?? '');
      })
      .finally(() => setLoadingApps(false));
  }, [selectedJobId]);

  const selectedJob = useMemo(
    () => jobs.find((j) => j.id === selectedJobId) ?? null,
    [jobs, selectedJobId]
  );

  const selectedApp = useMemo(
    () => applications.find((a) => a.id === selectedAppId) ?? null,
    [applications, selectedAppId]
  );

  useEffect(() => {
    if (selectedApp) {
      setEditStatus(selectedApp.hiringStatus);
      setEditNotes(selectedApp.recruiterNotes);
    }
  }, [selectedApp]);

  const categoryCounts = useMemo(() => {
    return {
      ALL: applications.length,
      SHORTLISTED: applications.filter((a) => a.matchCategory === 'SHORTLISTED').length,
      NEEDS_REVIEW: applications.filter((a) => a.matchCategory === 'NEEDS_REVIEW').length,
      LOW_MATCH: applications.filter((a) => a.matchCategory === 'LOW_MATCH').length,
    };
  }, [applications]);

  const averageScore = useMemo(() => {
    if (applications.length === 0) return 0;
    const sum = applications.reduce((acc, app) => acc + app.scoreBreakdown.overallScore, 0);
    return Math.round(sum / applications.length);
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      if (categoryTab !== 'ALL' && app.matchCategory !== categoryTab) return false;
      if (statusFilter !== 'ALL' && app.hiringStatus !== statusFilter) return false;
      if (app.scoreBreakdown.overallScore < minScoreFilter) return false;
      if (q) {
        const hay = `${app.fullName} ${app.email} ${app.skillsSummary} ${app.matchedSkills.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [applications, categoryTab, statusFilter, minScoreFilter, searchQuery]);

  const totalWeights = weightSkills + weightSemantic + weightExperience + weightQualifications;

  const handleCopyLink = async () => {
    if (!selectedJob) return;
    const url = `${window.location.origin}/apply/${selectedJob.publicToken}`;
    await navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleAddExtraField = () => {
    const trimmed = newExtraLabel.trim();
    if (!trimmed) return;
    const id = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    const options =
      newExtraType === 'select'
        ? newExtraOptions
            .split(',')
            .map((o) => o.trim())
            .filter(Boolean)
        : undefined;
    setExtraFields((prev) => [
      ...prev,
      {
        id: `${id}_${Date.now()}`,
        label: trimmed,
        required: false,
        type: newExtraType,
        options,
      },
    ]);
    setNewExtraLabel('');
    setNewExtraOptions('');
  };

  const applyWeightPreset = (skills: number, semantic: number, exp: number, qual: number) => {
    setWeightSkills(skills);
    setWeightSemantic(semantic);
    setWeightExperience(exp);
    setWeightQualifications(qual);
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setCreateJobError('');

    if (totalWeights !== 100) {
      setCreateJobError(`Scoring weights must sum to 100% (currently ${totalWeights}%).`);
      return;
    }

    const reqSkills = requiredSkillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (reqSkills.length === 0) {
      setCreateJobError('Please specify at least one required skill.');
      return;
    }

    setCreatingJob(true);
    try {
      const payload: CreateJobPayload = {
        title: jobTitle,
        department,
        location,
        employmentType,
        description,
        requiredSkills: reqSkills,
        preferredSkills: preferredSkillsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        minExperienceYears: minExp,
        educationCriteria,
        scoringWeights: {
          requiredSkillMatch: weightSkills,
          semanticSimilarity: weightSemantic,
          relevantExperience: weightExperience,
          qualifications: weightQualifications,
        },
        extraFields,
        retentionDays,
      };
      const created = await jobService.createJob(payload, user);
      setJobs((prev) => [created, ...prev]);
      setSelectedJobId(created.id);
      setShowCreateModal(false);
      setJobTitle('');
      setDescription('');
      setRequiredSkillsInput('');
      setPreferredSkillsInput('');
    } catch (err) {
      setCreateJobError(err instanceof Error ? err.message : 'Unable to create job.');
    } finally {
      setCreatingJob(false);
    }
  };

  const handleSaveReview = async () => {
    if (!selectedApp || !user) return;
    setSavingReview(true);
    setReviewSavedMsg('');
    try {
      const updated = await applicationService.updateApplicationReview(
        selectedApp.id,
        { hiringStatus: editStatus, recruiterNotes: editNotes },
        user.fullName
      );
      setApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      setReviewSavedMsg('Review status and notes saved.');
      setTimeout(() => setReviewSavedMsg(''), 2500);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Unable to save review.');
    } finally {
      setSavingReview(false);
    }
  };

  const handleDeleteApplication = async (applicationId: string) => {
    try {
      await applicationService.deleteApplication(applicationId);
      const remaining = applications.filter((a) => a.id !== applicationId);
      setApplications(remaining);
      setSelectedAppId(remaining[0]?.id ?? '');
      setConfirmDeleteId(null);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Unable to delete application.');
    }
  };

  const handleDownloadResume = async (app: CandidateApplication) => {
    setDownloadingResume(true);
    try {
      await applicationService.downloadResume(app.id, app.resumeFileName);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Unable to download resume.');
    } finally {
      setDownloadingResume(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Recruiter Screening Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Create job postings, share unique candidate links, and review explainable AI match
            recommendations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          Create New Job
        </button>
      </div>

      {/* Responsible AI Guardrail Banner */}
      <div className="mt-5 flex items-start gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-xs text-indigo-900">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
        <span>
          <strong>Decision-Support Only:</strong> Shortlisted, Needs Review, and Low Match
          groupings assist triage and never make automated hiring or rejection decisions.
        </span>
      </div>

      {apiError && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          Backend API Error: {apiError}
        </div>
      )}

      {/* Job Selector & Shareable Link */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-4">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Your Job Postings ({jobs.length})
          </h2>
          {loadingJobs ? (
            <p className="text-sm text-slate-500">Loading jobs...</p>
          ) : (
            jobs.map((job) => {
              const active = job.id === selectedJobId;
              return (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => setSelectedJobId(job.id)}
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    active
                      ? 'border-indigo-500 bg-indigo-50/50 ring-2 ring-indigo-100'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">{job.title}</h3>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {job.applicantCount} applicants
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {job.department} · {job.location}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-indigo-700">
                    {formatMinExperience(job.minExperienceYears)}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Selected Job Workspace */}
        <div className="space-y-6 lg:col-span-8">
          {selectedJob ? (
            <>
              {/* KPI Metrics Strip */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Total Applicants
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">
                    {categoryCounts.ALL}
                  </p>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-2xs">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                    Shortlisted Tier
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                    {categoryCounts.SHORTLISTED}
                  </p>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 shadow-2xs">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-700">
                    Needs Review
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-amber-700">
                    {categoryCounts.NEEDS_REVIEW}
                  </p>
                </div>
                <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 shadow-2xs">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
                    Avg Match Score
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-indigo-700">{averageScore}%</p>
                </div>
              </div>

              {/* Unique Application Link Bar */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                      Unique Shareable Application Link
                    </p>
                    <p className="mt-1 break-all font-mono text-xs text-slate-700">
                      {`${window.location.origin}/apply/${selectedJob.publicToken}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Link
                        </>
                      )}
                    </button>
                    <Link
                      to={`/apply/${selectedJob.publicToken}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Preview Apply Page
                    </Link>
                  </div>
                </div>
              </div>

              {/* Grouping Tabs + Filters */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4">
                  {(
                    [
                      { key: 'ALL', label: 'All Applicants' },
                      { key: 'SHORTLISTED', label: 'Shortlisted' },
                      { key: 'NEEDS_REVIEW', label: 'Needs Review' },
                      { key: 'LOW_MATCH', label: 'Low Match' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setCategoryTab(tab.key)}
                      className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        categoryTab === tab.key
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                          categoryTab === tab.key ? 'bg-indigo-500 text-white' : 'bg-white text-slate-700'
                        }`}
                      >
                        {categoryCounts[tab.key]}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search name, email, skill..."
                      className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'ALL' | HiringStatus)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500"
                  >
                    <option value="ALL">All Hiring Statuses</option>
                    {HIRING_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-600">
                    <span>Min Score: {minScoreFilter}%</span>
                    <input
                      type="range"
                      min={0}
                      max={90}
                      step={5}
                      value={minScoreFilter}
                      onChange={(e) => setMinScoreFilter(Number(e.target.value))}
                      className="w-full accent-indigo-600"
                    />
                  </div>
                </div>

                {/* Applicant List */}
                <div className="mt-4 space-y-2">
                  {loadingApps ? (
                    <p className="py-6 text-center text-xs text-slate-500">Loading applicants...</p>
                  ) : filteredApplications.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500">
                      No applicants match the current filters.
                    </p>
                  ) : (
                    filteredApplications.map((app) => {
                      const active = app.id === selectedAppId;
                      return (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => setSelectedAppId(app.id)}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition ${
                            active
                              ? 'border-indigo-500 bg-indigo-50/40'
                              : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-slate-900">
                                {app.fullName}
                              </span>
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                                {app.hiringStatus.replace('_', ' ')}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {app.currentRole || app.highestEducation} ·{' '}
                              {formatExperienceYears(app.yearsOfExperience)} · {app.resumeFileName}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="text-base font-bold text-slate-900">
                              {app.scoreBreakdown.overallScore}%
                            </span>
                            <p className="text-[11px] text-slate-500">
                              {app.matchCategory.replace('_', ' ')}
                            </p>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Candidate Detail Inspector */}
              {selectedApp && (
                <div className="space-y-5">
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                      <div>
                        <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                          <User className="h-5 w-5 text-indigo-600" />
                          {selectedApp.fullName}
                        </h3>
                        <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Mail className="h-3.5 w-3.5 text-slate-400" />
                            {selectedApp.email}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3.5 w-3.5 text-slate-400" />
                            {selectedApp.phoneNumber}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
                            {selectedApp.highestEducation} · {selectedApp.institution} (
                            {selectedApp.graduationYear})
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDownloadResume(selectedApp)}
                          disabled={downloadingResume}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-60"
                        >
                          <Download className="h-3.5 w-3.5" />
                          {downloadingResume ? 'Downloading...' : 'Download Resume'}
                        </button>

                        {confirmDeleteId === selectedApp.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDeleteApplication(selectedApp.id)}
                              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(selectedApp.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete Record
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 text-xs sm:grid-cols-2">
                      <div className="rounded-xl bg-slate-50 p-3.5">
                        <p className="font-semibold text-slate-800">Submitted Profile &amp; Resume</p>
                        <p className="mt-1 text-slate-600">
                          <strong>Resume:</strong> {selectedApp.resumeFileName} (
                          {selectedApp.resumeFileSizeKb} KB)
                        </p>
                        <p className="mt-1 text-slate-600">
                          <strong>Experience:</strong>{' '}
                          {formatExperienceYears(selectedApp.yearsOfExperience)} (
                          {selectedApp.currentRole || 'N/A'})
                        </p>
                        {selectedApp.linkedinOrPortfolio && (
                          <p className="mt-1 truncate text-indigo-600">
                            <strong>Portfolio:</strong> {selectedApp.linkedinOrPortfolio}
                          </p>
                        )}
                      </div>

                      <div className="rounded-xl bg-slate-50 p-3.5">
                        <p className="font-semibold text-slate-800">Extra Recruiter Details</p>
                        {Object.keys(selectedApp.extraFieldResponses).length > 0 ? (
                          Object.entries(selectedApp.extraFieldResponses).map(([key, val]) => (
                            <p key={key} className="mt-1 text-slate-600">
                              <strong className="capitalize">{key.replace(/_/g, ' ')}:</strong>{' '}
                              {val || '—'}
                            </p>
                          ))
                        ) : (
                          <p className="mt-1 text-slate-500">No extra responses submitted.</p>
                        )}
                      </div>
                    </div>

                    {selectedApp.coverNote && (
                      <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs text-slate-700">
                        <strong className="text-slate-900">Candidate Cover Note:</strong>{' '}
                        {selectedApp.coverNote}
                      </div>
                    )}
                  </div>

                  <ScoreBreakdownCard
                    breakdown={selectedApp.scoreBreakdown}
                    matchCategory={selectedApp.matchCategory}
                    matchedSkills={selectedApp.matchedSkills}
                    missingSkills={selectedApp.missingSkills}
                  />

                  {/* Parsed Resume & Human Review Controls */}
                  <div className="grid gap-5 lg:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                        <FileText className="h-4 w-4 text-indigo-600" />
                        Parsed Resume Summary ({selectedApp.parsedResume.parserConfidence} Confidence)
                      </h4>
                      <div className="mt-3 space-y-3 text-xs text-slate-600">
                        <div>
                          <p className="font-semibold text-slate-800">Education</p>
                          <p>{selectedApp.parsedResume.education.join(' · ') || 'None extracted'}</p>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">Experience</p>
                          <p>{selectedApp.parsedResume.experience.join(' · ') || 'None extracted'}</p>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">Projects &amp; Certifications</p>
                          <p>
                            {[
                              ...selectedApp.parsedResume.projects,
                              ...selectedApp.parsedResume.certifications,
                            ].join(' · ') || 'None extracted'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                        <Briefcase className="h-4 w-4 text-indigo-600" />
                        Recruiter Review &amp; Status
                      </h4>
                      <div className="mt-3 space-y-3">
                        <div>
                          <label className="mb-1 block text-xs font-medium text-slate-700">
                            Hiring Status
                          </label>
                          <select
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value as HiringStatus)}
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500"
                          >
                            {HIRING_STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st.replace('_', ' ')}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-medium text-slate-700">
                            Recruiter Notes
                          </label>
                          <textarea
                            rows={3}
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            placeholder="Add interview feedback or review notes..."
                            className="w-full rounded-xl border border-slate-300 p-2.5 text-xs outline-none focus:border-indigo-500"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleSaveReview}
                          disabled={savingReview}
                          className="w-full rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                        >
                          {savingReview ? 'Saving...' : 'Save Review Decision'}
                        </button>
                        {reviewSavedMsg && (
                          <p className="text-center text-xs font-medium text-emerald-700">
                            {reviewSavedMsg}
                          </p>
                        )}
                      </div>

                      {selectedApp.reviewHistory.length > 0 && (
                        <div className="mt-4 border-t border-slate-100 pt-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                            Review History
                          </p>
                          <div className="mt-2 max-h-28 space-y-1.5 overflow-y-auto text-[11px] text-slate-600">
                            {selectedApp.reviewHistory.map((entry) => (
                              <div key={entry.id} className="rounded-lg bg-slate-50 p-2">
                                <span className="font-semibold text-slate-800">
                                  {entry.reviewerName}
                                </span>{' '}
                                · {entry.action}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
              Select or create a job posting to manage candidate applications.
            </div>
          )}
        </div>
      </div>

      {/* Create Job Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]">
          <div className="animate-modal-in max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">
                Create Job &amp; Generate Application Link
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Job Title *</label>
                  <input
                    type="text"
                    required
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="Backend Java Engineer"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Department *</label>
                  <input
                    type="text"
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Location *</label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Type *</label>
                  <select
                    value={employmentType}
                    onChange={(e) =>
                      setEmploymentType(e.target.value as JobPosting['employmentType'])
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Part-Time">Part-Time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Min Experience (yrs)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    step={0.5}
                    value={minExp}
                    onChange={(e) => setMinExp(Math.max(0, Number(e.target.value)))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                  <div className="mt-1.5 flex flex-wrap items-center gap-1">
                    {[
                      { label: 'Fresher (0)', val: 0 },
                      { label: '1 yr', val: 1 },
                      { label: '2 yrs', val: 2 },
                      { label: '3 yrs', val: 3 },
                      { label: '5 yrs', val: 5 },
                    ].map((preset) => (
                      <button
                        key={preset.val}
                        type="button"
                        onClick={() => setMinExp(preset.val)}
                        className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                          minExp === preset.val
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1 text-[11px] font-medium text-indigo-700">
                    Candidate view: {formatMinExperience(minExp)}
                  </p>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Job Description *
                </label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe responsibilities, tech stack, and role expectations..."
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Required Skills (comma-separated) *
                  </label>
                  <input
                    type="text"
                    required
                    value={requiredSkillsInput}
                    onChange={(e) => setRequiredSkillsInput(e.target.value)}
                    placeholder="Java, Spring Boot, PostgreSQL, REST API"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Preferred Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={preferredSkillsInput}
                    onChange={(e) => setPreferredSkillsInput(e.target.value)}
                    placeholder="Docker, AWS, React"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Education Criteria *
                  </label>
                  <input
                    type="text"
                    required
                    value={educationCriteria}
                    onChange={(e) => setEducationCriteria(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Resume Retention (days)
                  </label>
                  <input
                    type="number"
                    min={15}
                    max={365}
                    value={retentionDays}
                    onChange={(e) => setRetentionDays(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Configurable Scoring Weights */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                    Configurable Scoring Weights (Must sum to 100%)
                  </p>
                  <span
                    className={`text-xs font-bold ${
                      totalWeights === 100 ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    Total: {totalWeights}%
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => applyWeightPreset(40, 30, 20, 10)}
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                  >
                    Balanced (40/30/20/10)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyWeightPreset(55, 25, 15, 5)}
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                  >
                    Skills-Heavy (55/25/15/5)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyWeightPreset(30, 25, 35, 10)}
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                  >
                    Experience-First (30/25/35/10)
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div>
                    <label className="block text-[11px] text-slate-600">Skills (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={weightSkills}
                      onChange={(e) => setWeightSkills(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600">Semantic (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={weightSemantic}
                      onChange={(e) => setWeightSemantic(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600">Experience (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={weightExperience}
                      onChange={(e) => setWeightExperience(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600">Education (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={weightQualifications}
                      onChange={(e) => setWeightQualifications(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Extra Custom Candidate Form Fields */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                  Extra Applicant Questions (Added alongside Name, Phone, Education &amp; Resume)
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {extraFields.map((field) => (
                    <span
                      key={field.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700"
                    >
                      {field.label}
                      <button
                        type="button"
                        onClick={() =>
                          setExtraFields((prev) => prev.filter((f) => f.id !== field.id))
                        }
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="mt-3 space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={newExtraLabel}
                      onChange={(e) => setNewExtraLabel(e.target.value)}
                      placeholder="Add custom field (e.g., Expected Salary, GitHub URL)"
                      className="min-w-[180px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
                    />
                    <select
                      value={newExtraType}
                      onChange={(e) => setNewExtraType(e.target.value as JobExtraField['type'])}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-indigo-500"
                    >
                      <option value="text">Text</option>
                      <option value="number">Number</option>
                      <option value="url">URL</option>
                      <option value="select">Dropdown</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleAddExtraField}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Add Field
                    </button>
                  </div>
                  {newExtraType === 'select' && (
                    <input
                      type="text"
                      value={newExtraOptions}
                      onChange={(e) => setNewExtraOptions(e.target.value)}
                      placeholder="Dropdown options (comma-separated, e.g., Remote, Hybrid, On-site)"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
                    />
                  )}
                </div>
              </div>

              {createJobError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
                  {createJobError}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingJob}
                  className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {creatingJob ? 'Creating...' : 'Create Job & Generate Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
