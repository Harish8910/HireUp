import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import type { MatchCategory, ScoreBreakdown } from '../types';

interface ScoreBreakdownCardProps {
  breakdown: ScoreBreakdown;
  matchCategory: MatchCategory;
  matchedSkills: string[];
  missingSkills: string[];
  title?: string;
}

const CATEGORY_STYLES: Record<MatchCategory, { label: string; badge: string }> = {
  SHORTLISTED: {
    label: 'Recommended: Shortlisted',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  NEEDS_REVIEW: {
    label: 'Recommended: Needs Review',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  LOW_MATCH: {
    label: 'Recommended: Low Match',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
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
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          <p className="mt-0.5 text-xs text-slate-500">{breakdown.explanationSummary}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${category.badge}`}>
            {category.label}
          </span>
          <div className="flex h-14 w-14 flex-col items-center justify-center rounded-xl bg-slate-900 text-white">
            <span className="text-lg font-bold leading-none">{breakdown.overallScore}%</span>
            <span className="mt-0.5 text-[10px] uppercase tracking-wider text-slate-300">Score</span>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {rows.map((row) => (
          <div key={row.label}>
            <div className="mb-1 flex items-center justify-between text-xs font-medium">
              <span className="text-slate-700">
                {row.label}{' '}
                <span className="text-slate-400">({row.weight}% weight)</span>
              </span>
              <span className="font-semibold text-slate-900">{row.score}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all ${row.barColor}`}
                style={{ width: `${Math.min(100, Math.max(0, row.score))}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Matched Skills ({matchedSkills.length})
          </p>
          {matchedSkills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {matchedSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No required skills matched in extracted text.</p>
          )}
        </div>

        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-700">
            <AlertCircle className="h-3.5 w-3.5" />
            Not Detected in Parsed Text ({missingSkills.length})
          </p>
          {missingSkills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {missingSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800"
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

      <div className="mt-4 flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
        <span>{breakdown.parserNotice}</span>
      </div>
    </div>
  );
}
