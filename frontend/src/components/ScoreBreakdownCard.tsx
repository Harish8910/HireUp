import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import type { MatchCategory, ScoreBreakdown } from '../types';

interface ScoreBreakdownCardProps {
  breakdown: ScoreBreakdown;
  matchCategory: MatchCategory;
  matchedSkills: string[];
  missingSkills: string[];
  title?: string;
}

const CATEGORY_STYLES: Record<
  MatchCategory,
  { label: string; badge: string; ringStroke: string; scoreText: string }
> = {
  SHORTLISTED: {
    label: 'Recommended: Shortlisted',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    ringStroke: 'stroke-emerald-600',
    scoreText: 'text-emerald-700',
  },
  NEEDS_REVIEW: {
    label: 'Recommended: Needs Review',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    ringStroke: 'stroke-amber-500',
    scoreText: 'text-amber-700',
  },
  LOW_MATCH: {
    label: 'Recommended: Low Match',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    ringStroke: 'stroke-rose-500',
    scoreText: 'text-rose-700',
  },
};

export function ScoreBreakdownCard({
  breakdown,
  matchCategory,
  matchedSkills,
  missingSkills,
  title = 'Explainable Compatibility Score',
}: ScoreBreakdownCardProps) {
  const category = CATEGORY_STYLES[matchCategory];
  const clampedScore = Math.min(100, Math.max(0, breakdown.overallScore));
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clampedScore / 100) * circumference;

  const rows = [
    {
      label: 'Required-Skill Match',
      score: breakdown.requiredSkillScore,
      weight: breakdown.weightsApplied.requiredSkillMatch,
      barColor: 'bg-indigo-600',
    },
    {
      label: 'Semantic Similarity',
      score: breakdown.semanticSimilarityScore,
      weight: breakdown.weightsApplied.semanticSimilarity,
      barColor: 'bg-violet-600',
    },
    {
      label: 'Relevant Experience',
      score: breakdown.relevantExperienceScore,
      weight: breakdown.weightsApplied.relevantExperience,
      barColor: 'bg-sky-600',
    },
    {
      label: 'Qualifications & Education',
      score: breakdown.qualificationsScore,
      weight: breakdown.weightsApplied.qualifications,
      barColor: 'bg-teal-600',
    },
  ];

  return (
    <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="max-w-lg">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-base font-bold text-slate-900">{title}</h3>
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${category.badge}`}>
              {category.label}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            {breakdown.explanationSummary}
          </p>
        </div>

        {/* Radial SVG Score Gauge */}
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
          <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64" aria-label={`Score ${clampedScore}%`}>
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              strokeWidth="6"
              className="stroke-slate-100"
            />
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className={`${category.ringStroke} transition-all duration-700 ease-out`}
            />
          </svg>
          <span className={`absolute text-sm font-extrabold ${category.scoreText}`}>
            {clampedScore}%
          </span>
        </div>
      </div>

      <div className="mt-5 space-y-3.5">
        {rows.map((row) => (
          <div key={row.label}>
            <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
              <span className="text-slate-700">
                {row.label}{' '}
                <span className="text-slate-400">({row.weight}% weight)</span>
              </span>
              <span className="font-bold text-slate-900">{row.score}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-700 ease-out ${row.barColor}`}
                style={{ width: `${Math.min(100, Math.max(0, row.score))}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
        <div className="rounded-xl bg-emerald-50/40 p-3.5">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Matched Skills ({matchedSkills.length})
          </p>
          {matchedSkills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {matchedSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md border border-emerald-200 bg-white px-2 py-0.5 text-xs font-medium text-emerald-800 shadow-2xs"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No required skills matched in extracted text.</p>
          )}
        </div>

        <div className="rounded-xl bg-amber-50/40 p-3.5">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-700">
            <AlertCircle className="h-3.5 w-3.5" />
            Not Detected in Parsed Text ({missingSkills.length})
          </p>
          {missingSkills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {missingSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md border border-amber-200 bg-white px-2 py-0.5 text-xs font-medium text-amber-800 shadow-2xs"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">All target skills detected.</p>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
        <span>{breakdown.parserNotice}</span>
      </div>
    </div>
  );
}
