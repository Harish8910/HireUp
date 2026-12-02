export type UserRole = 'RECRUITER' | 'CANDIDATE';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  companyName?: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface ScoringWeights {
  requiredSkillMatch: number; // default 40
  semanticSimilarity: number; // default 30
  relevantExperience: number; // default 20
  qualifications: number;     // default 10
}

export interface JobExtraField {
  id: string;
  label: string;
  placeholder?: string;
  required: boolean;
  type: 'text' | 'number' | 'select' | 'url';
  options?: string[];
}

export interface JobPosting {
  id: string;
  publicToken: string;
  title: string;
  department: string;
  location: string;
  employmentType: 'Full-Time' | 'Part-Time' | 'Contract' | 'Internship';
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  minExperienceYears: number;
  educationCriteria: string;
  scoringWeights: ScoringWeights;
  extraFields: JobExtraField[];
  retentionDays: number;
  isActive: boolean;
  createdAt: string;
  recruiterName: string;
  companyName: string;
  applicantCount: number;
}

export interface CreateJobPayload {
  title: string;
  department: string;
  location: string;
  employmentType: 'Full-Time' | 'Part-Time' | 'Contract' | 'Internship';
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  minExperienceYears: number;
  educationCriteria: string;
  scoringWeights: ScoringWeights;
  extraFields: JobExtraField[];
  retentionDays: number;
}

export type MatchCategory = 'SHORTLISTED' | 'NEEDS_REVIEW' | 'LOW_MATCH';

export type HiringStatus =
  | 'NEW'
  | 'IN_REVIEW'
  | 'SHORTLISTED'
  | 'INTERVIEW'
  | 'OFFER'
  | 'REJECTED'
  | 'ARCHIVED';

export interface ScoreBreakdown {
  overallScore: number;
  requiredSkillScore: number;
  semanticSimilarityScore: number;
  relevantExperienceScore: number;
  qualificationsScore: number;
  weightsApplied: ScoringWeights;
  explanationSummary: string;
  parserNotice: string;
}

export interface ParsedResumeData {
  extractedSkills: string[];
  education: string[];
  experience: string[];
  projects: string[];
  certifications: string[];
  estimatedYearsExperience: number;
  parserConfidence: 'HIGH' | 'MEDIUM' | 'LOW';
  extractionWarnings: string[];
}

export interface ReviewHistoryEntry {
  id: string;
  reviewerName: string;
  action: string;
  note?: string;
  previousStatus?: HiringStatus;
  newStatus?: HiringStatus;
  createdAt: string;
}

export interface CandidateApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  candidateId: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  highestEducation: string;
  institution: string;
  graduationYear: string;
  fieldOfStudy: string;
  yearsOfExperience: number;
  currentRole: string;
  linkedinOrPortfolio: string;
  skillsSummary: string;
  coverNote: string;
  extraFieldResponses: Record<string, string>;
  resumeFileName: string;
  resumeFileSizeKb: number;
  matchCategory: MatchCategory;
  hiringStatus: HiringStatus;
  scoreBreakdown: ScoreBreakdown;
  matchedSkills: string[];
  missingSkills: string[]; // labeled as "Not detected in parsed text"
  parsedResume: ParsedResumeData;
  recruiterNotes: string;
  reviewHistory: ReviewHistoryEntry[];
  appliedAt: string;
}

export interface ApplicationSubmissionPayload {
  fullName: string;
  email: string;
  phoneNumber: string;
  highestEducation: string;
  institution: string;
  graduationYear: string;
  fieldOfStudy: string;
  yearsOfExperience: number;
  currentRole: string;
  linkedinOrPortfolio: string;
  skillsSummary: string;
  coverNote: string;
  extraFieldResponses: Record<string, string>;
  resumeFile: File;
}

export interface AtsCheckResult {
  estimatedScore: number;
  matchCategory: MatchCategory;
  scoreBreakdown: ScoreBreakdown;
  matchedSkills: string[];
  missingSkills: string[];
  parsedResume: ParsedResumeData;
  suggestions: string[];
  responsibleDisclaimer: string;
}
