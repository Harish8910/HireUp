import type {
  ApplicationSubmissionPayload,
  AtsCheckResult,
  AuthResponse,
  AuthUser,
  CandidateApplication,
  CreateJobPayload,
  HiringStatus,
  JobPosting,
  MatchCategory,
  ScoringWeights,
} from '../types';

const DEMO_DB_KEY = 'hireup_demo_database_v1';

interface DemoUserRecord extends AuthUser {
  password: string;
}

interface DemoDatabase {
  users: DemoUserRecord[];
  jobs: JobPosting[];
  applications: CandidateApplication[];
}

const KNOWN_SKILLS = [
  'Java',
  'Spring Boot',
  'React',
  'TypeScript',
  'JavaScript',
  'Python',
  'FastAPI',
  'PostgreSQL',
  'Docker',
  'Tailwind CSS',
  'AWS',
  'S3',
  'REST API',
  'Spring Security',
  'JWT',
  'Hibernate',
  'JPA',
  'spaCy',
  'scikit-learn',
  'NLP',
  'PyMuPDF',
  'Git',
  'Kubernetes',
  'Redis',
  'Microservices',
  'SQL',
  'HTML',
  'CSS',
  'Node.js',
  'Machine Learning',
  'Data Structures',
];

function createSeedDatabase(): DemoDatabase {
  const recruiterId = 'rec-1';
  const candidateId = 'cand-1';

  const jobs: JobPosting[] = [
    {
      id: 'job-1',
      publicToken: 'hireup-fullstack-java-react',
      title: 'Full-Stack Software Engineer (Java + React)',
      department: 'Engineering',
      location: 'Bengaluru / Hybrid',
      employmentType: 'Full-Time',
      description:
        'We are looking for a Full-Stack Engineer to build secure web portals using React, TypeScript, Tailwind CSS, Java, Spring Boot, and PostgreSQL. You will collaborate with product and AI teams to ship REST APIs, integrate document-processing microservices, and maintain clean test coverage.',
      requiredSkills: ['Java', 'Spring Boot', 'React', 'TypeScript', 'PostgreSQL', 'REST API'],
      preferredSkills: ['Tailwind CSS', 'Docker', 'AWS', 'JWT'],
      minExperienceYears: 2,
      educationCriteria: "Bachelor's degree in Computer Science, Engineering, or equivalent practical experience",
      scoringWeights: {
        requiredSkillMatch: 40,
        semanticSimilarity: 30,
        relevantExperience: 20,
        qualifications: 10,
      },
      extraFields: [
        {
          id: 'notice_period',
          label: 'Notice Period / Availability',
          placeholder: 'e.g., Immediate / 30 days',
          required: true,
          type: 'text',
        },
        {
          id: 'preferred_work_mode',
          label: 'Preferred Work Mode',
          required: true,
          type: 'select',
          options: ['Hybrid', 'Remote', 'On-site'],
        },
      ],
      retentionDays: 90,
      isActive: true,
      createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
      recruiterName: 'Ananya Rao',
      companyName: 'HireUp Labs',
      applicantCount: 3,
    },
    {
      id: 'job-2',
      publicToken: 'hireup-python-nlp-engineer',
      title: 'AI & NLP Backend Engineer (Python / FastAPI)',
      department: 'Applied AI',
      location: 'Remote',
      employmentType: 'Full-Time',
      description:
        'Join our Applied AI team to build resume parsing, document intelligence, and semantic matching pipelines using Python, FastAPI, spaCy, scikit-learn, and Sentence Transformers with responsible and explainable AI safeguards.',
      requiredSkills: ['Python', 'FastAPI', 'spaCy', 'scikit-learn', 'NLP', 'PostgreSQL'],
      preferredSkills: ['Docker', 'PyMuPDF', 'Machine Learning', 'REST API'],
      minExperienceYears: 1,
      educationCriteria: "Bachelor's or Master's in Computer Science, Data Science, or related field",
      scoringWeights: {
        requiredSkillMatch: 40,
        semanticSimilarity: 30,
        relevantExperience: 20,
        qualifications: 10,
      },
      extraFields: [
        {
          id: 'github_url',
          label: 'GitHub or Project Portfolio URL',
          placeholder: 'https://github.com/username',
          required: false,
          type: 'url',
        },
      ],
      retentionDays: 90,
      isActive: true,
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      recruiterName: 'Ananya Rao',
      companyName: 'HireUp Labs',
      applicantCount: 0,
    },
  ];

  const applications: CandidateApplication[] = [
    {
      id: 'app-1',
      jobId: 'job-1',
      jobTitle: 'Full-Stack Software Engineer (Java + React)',
      candidateId: 'cand-1',
      fullName: 'Aarav Mehta',
      email: 'candidate@hireup.dev',
      phoneNumber: '+91 98765 43210',
      highestEducation: "B.Tech in Computer Science",
      institution: 'NIT Karnataka',
      graduationYear: '2022',
      fieldOfStudy: 'Computer Science & Engineering',
      yearsOfExperience: 3,
      currentRole: 'Software Engineer',
      linkedinOrPortfolio: 'https://github.com/aarav-mehta',
      skillsSummary: 'Java, Spring Boot, React, TypeScript, PostgreSQL, Docker, REST API',
      coverNote: 'Built enterprise SaaS portals in Spring Boot and React with JWT authentication.',
      extraFieldResponses: {
        notice_period: '30 days',
        preferred_work_mode: 'Hybrid',
      },
      resumeFileName: 'Aarav_Mehta_Resume.pdf',
      resumeFileSizeKb: 284,
      matchCategory: 'SHORTLISTED',
      hiringStatus: 'SHORTLISTED',
      scoreBreakdown: {
        overallScore: 88,
        requiredSkillScore: 100,
        semanticSimilarityScore: 81,
        relevantExperienceScore: 90,
        qualificationsScore: 70,
        weightsApplied: { ...jobs[0].scoringWeights },
        explanationSummary:
          'Strong alignment across all 6 required skills (Java, Spring Boot, React, TypeScript, PostgreSQL, REST API) and 3 years of relevant full-stack experience exceeding the 2-year baseline.',
        parserNotice:
          'Automated score for decision support only. Any skill not listed in Matched Skills simply was not detected in the parsed text.',
      },
      matchedSkills: ['Java', 'Spring Boot', 'React', 'TypeScript', 'PostgreSQL', 'REST API'],
      missingSkills: [],
      parsedResume: {
        extractedSkills: ['Java', 'Spring Boot', 'React', 'TypeScript', 'PostgreSQL', 'REST API', 'Docker', 'JWT'],
        education: ['B.Tech in Computer Science — NIT Karnataka (2022)'],
        experience: [
          'Software Engineer at FinStack Systems (2022–Present): Built Spring Boot microservices and React dashboards.',
        ],
        projects: ['Secure Document Workflow Portal using Spring Security & S3'],
        certifications: ['AWS Certified Developer – Associate'],
        estimatedYearsExperience: 3,
        parserConfidence: 'HIGH',
        extractionWarnings: [],
      },
      recruiterNotes: 'Strong full-stack match. Schedule technical interview round.',
      reviewHistory: [
        {
          id: 'rh-1',
          reviewerName: 'Ananya Rao',
          action: 'Moved to Shortlisted',
          note: 'Strong full-stack match. Schedule technical interview round.',
          previousStatus: 'NEW',
          newStatus: 'SHORTLISTED',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        },
      ],
      appliedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      id: 'app-2',
      jobId: 'job-1',
      jobTitle: 'Full-Stack Software Engineer (Java + React)',
      candidateId: 'cand-2',
      fullName: 'Priya Sharma',
      email: 'priya.sharma@example.com',
      phoneNumber: '+91 91234 56789',
      highestEducation: 'B.E. in Information Technology',
      institution: 'Pune Institute of Computer Technology',
      graduationYear: '2024',
      fieldOfStudy: 'Information Technology',
      yearsOfExperience: 1,
      currentRole: 'Frontend Developer',
      linkedinOrPortfolio: 'https://linkedin.com/in/priyasharma',
      skillsSummary: 'React, TypeScript, Tailwind CSS, JavaScript, REST API, SQL',
      coverNote: 'Focused on React + TypeScript UIs and currently learning Spring Boot backends.',
      extraFieldResponses: {
        notice_period: 'Immediate',
        preferred_work_mode: 'Remote',
      },
      resumeFileName: 'Priya_Sharma_CV.docx',
      resumeFileSizeKb: 192,
      matchCategory: 'NEEDS_REVIEW',
      hiringStatus: 'IN_REVIEW',
      scoreBreakdown: {
        overallScore: 63,
        requiredSkillScore: 50,
        semanticSimilarityScore: 74,
        relevantExperienceScore: 65,
        qualificationsScore: 80,
        weightsApplied: { ...jobs[0].scoringWeights },
        explanationSummary:
          'Strong frontend match (React, TypeScript, REST API), while backend Java/Spring Boot/PostgreSQL keywords were not detected in the resume text. Recommended for human review.',
        parserNotice:
          'Skills not detected by the automated parser are not proof that the candidate lacks them.',
      },
      matchedSkills: ['React', 'TypeScript', 'REST API'],
      missingSkills: ['Java', 'Spring Boot', 'PostgreSQL'],
      parsedResume: {
        extractedSkills: ['React', 'TypeScript', 'Tailwind CSS', 'JavaScript', 'REST API', 'SQL', 'Git'],
        education: ['B.E. in Information Technology — PICT (2024)'],
        experience: ['Frontend Developer at WebCraft (2024–Present): Built TypeScript + Tailwind dashboards.'],
        projects: ['Interactive Analytics Portal in React 19 & Vite'],
        certifications: ['Meta Front-End Developer Certificate'],
        estimatedYearsExperience: 1,
        parserConfidence: 'HIGH',
        extractionWarnings: [],
      },
      recruiterNotes: 'Great React portfolio — review whether backend skills are needed immediately.',
      reviewHistory: [
        {
          id: 'rh-2',
          reviewerName: 'Ananya Rao',
          action: 'Marked In Review',
          note: 'Great React portfolio — review whether backend skills are needed immediately.',
          previousStatus: 'NEW',
          newStatus: 'IN_REVIEW',
          createdAt: new Date(Date.now() - 43200000).toISOString(),
        },
      ],
      appliedAt: new Date(Date.now() - 36 * 3600000).toISOString(),
    },
    {
      id: 'app-3',
      jobId: 'job-1',
      jobTitle: 'Full-Stack Software Engineer (Java + React)',
      candidateId: 'cand-3',
      fullName: 'Rohan Verma',
      email: 'rohan.verma@example.com',
      phoneNumber: '+91 99887 76655',
      highestEducation: 'B.Sc in Mathematics',
      institution: 'Delhi University',
      graduationYear: '2023',
      fieldOfStudy: 'Mathematics',
      yearsOfExperience: 0.5,
      currentRole: 'Data Analyst Intern',
      linkedinOrPortfolio: '',
      skillsSummary: 'Python, SQL, Excel, Data Analysis',
      coverNote: 'Looking to transition into software engineering.',
      extraFieldResponses: {
        notice_period: 'Immediate',
        preferred_work_mode: 'On-site',
      },
      resumeFileName: 'Rohan_Verma_Resume.pdf',
      resumeFileSizeKb: 145,
      matchCategory: 'LOW_MATCH',
      hiringStatus: 'NEW',
      scoreBreakdown: {
        overallScore: 34,
        requiredSkillScore: 17,
        semanticSimilarityScore: 42,
        relevantExperienceScore: 35,
        qualificationsScore: 70,
        weightsApplied: { ...jobs[0].scoringWeights },
        explanationSummary:
          'Limited overlap with required Java/Spring Boot/React stack; primary background is analytics and SQL.',
        parserNotice:
          'Automated categories support human triage only and never auto-reject applicants.',
      },
      matchedSkills: ['PostgreSQL'],
      missingSkills: ['Java', 'Spring Boot', 'React', 'TypeScript', 'REST API'],
      parsedResume: {
        extractedSkills: ['Python', 'SQL', 'PostgreSQL'],
        education: ['B.Sc in Mathematics — Delhi University (2023)'],
        experience: ['Data Analyst Intern (6 months): SQL reporting and data cleaning.'],
        projects: ['Sales Forecasting Dashboard'],
        certifications: [],
        estimatedYearsExperience: 0.5,
        parserConfidence: 'MEDIUM',
        extractionWarnings: ['Short resume text detected; verify project details manually if needed.'],
      },
      recruiterNotes: '',
      reviewHistory: [],
      appliedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
    },
  ];

  const users: DemoUserRecord[] = [
    {
      id: recruiterId,
      fullName: 'Ananya Rao',
      email: 'recruiter@hireup.dev',
      password: 'password123',
      role: 'RECRUITER',
      companyName: 'HireUp Labs',
    },
    {
      id: candidateId,
      fullName: 'Aarav Mehta',
      email: 'candidate@hireup.dev',
      password: 'password123',
      role: 'CANDIDATE',
    },
  ];

  return { users, jobs, applications };
}

function loadDb(): DemoDatabase {
  const raw = localStorage.getItem(DEMO_DB_KEY);
  if (!raw) {
    const seed = createSeedDatabase();
    localStorage.setItem(DEMO_DB_KEY, JSON.stringify(seed));
    return seed;
  }
  return JSON.parse(raw) as DemoDatabase;
}

function saveDb(db: DemoDatabase): void {
  localStorage.setItem(DEMO_DB_KEY, JSON.stringify(db));
}

function extractSkillsFromText(text: string): string[] {
  const lower = text.toLowerCase();
  return KNOWN_SKILLS.filter((skill) => {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(lower);
  });
}

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9+.# ]/g, ' ')
      .split(/\s+/)
      .filter((token) => token.length > 2)
  );
}

function computeJaccardPercent(a: string, b: string): number {
  const setA = tokenize(a);
  const setB = tokenize(b);
  if (setA.size === 0 || setB.size === 0) return 35;
  let intersection = 0;
  setA.forEach((token) => {
    if (setB.has(token)) intersection += 1;
  });
  const union = setA.size + setB.size - intersection;
  const raw = union === 0 ? 0 : (intersection / union) * 100;
  return Math.min(96, Math.max(25, Math.round(raw * 2.4)));
}

function classifyScore(score: number): MatchCategory {
  if (score >= 75) return 'SHORTLISTED';
  if (score >= 50) return 'NEEDS_REVIEW';
  return 'LOW_MATCH';
}

function evaluateCandidateText(params: {
  resumeText: string;
  jobDescription: string;
  requiredSkills: string[];
  minExperienceYears: number;
  yearsOfExperience: number;
  educationText: string;
  educationCriteria: string;
  weights: ScoringWeights;
}) {
  const detectedSkills = extractSkillsFromText(params.resumeText);
  const required =
    params.requiredSkills.length > 0
      ? params.requiredSkills
      : extractSkillsFromText(params.jobDescription);

  const normalizedDetected = new Set(detectedSkills.map((s) => s.toLowerCase()));
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  required.forEach((skill) => {
    if (
      normalizedDetected.has(skill.toLowerCase()) ||
      params.resumeText.toLowerCase().includes(skill.toLowerCase())
    ) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  });

  const requiredSkillScore =
    required.length === 0 ? 75 : Math.round((matchedSkills.length / required.length) * 100);
  const semanticSimilarityScore = computeJaccardPercent(params.resumeText, params.jobDescription);

  let relevantExperienceScore = 70;
  if (params.minExperienceYears > 0) {
    const ratio = params.yearsOfExperience / params.minExperienceYears;
    relevantExperienceScore = Math.min(100, Math.max(25, Math.round(ratio * 80)));
  }

  const eduLower = `${params.educationText} ${params.resumeText}`.toLowerCase();
  const hasDegree =
    /(b\.tech|b\.e|bachelor|b\.sc|m\.tech|master|m\.sc|mca|bca|degree|university|college)/i.test(
      eduLower
    );
  const qualificationsScore = hasDegree
    ? params.educationCriteria
      ? 85
      : 80
    : 55;

  const w = params.weights;
  const totalWeight =
    w.requiredSkillMatch + w.semanticSimilarity + w.relevantExperience + w.qualifications || 100;

  const overallScore = Math.round(
    (requiredSkillScore * w.requiredSkillMatch +
      semanticSimilarityScore * w.semanticSimilarity +
      relevantExperienceScore * w.relevantExperience +
      qualificationsScore * w.qualifications) /
      totalWeight
  );

  return {
    overallScore,
    matchCategory: classifyScore(overallScore),
    matchedSkills,
    missingSkills,
    detectedSkills,
    scoreBreakdown: {
      overallScore,
      requiredSkillScore,
      semanticSimilarityScore,
      relevantExperienceScore,
      qualificationsScore,
      weightsApplied: { ...w },
      explanationSummary:
        matchedSkills.length > 0
          ? `Detected ${matchedSkills.length} of ${Math.max(required.length, 1)} target skills (${matchedSkills.join(', ')}) with ${semanticSimilarityScore}% semantic content overlap.`
          : 'Few target keywords were detected in the extracted text; human review is recommended.',
      parserNotice:
        'Items listed as not detected reflect automated text extraction only and are never proof that a candidate lacks those skills.',
    },
  };
}

export async function readBasicTextFromFile(file: File): Promise<string> {
  try {
    const buffer = await file.slice(0, 200000).arrayBuffer();
    const decoder = new TextDecoder('utf-8', { fatal: false });
    const raw = decoder.decode(buffer);
    const clean = raw.replace(/[^\x20-\x7E\n]/g, ' ').replace(/\s+/g, ' ').trim();
    return `${file.name.replace(/[_.-]/g, ' ')} ${clean.slice(0, 6000)}`;
  } catch {
    return file.name;
  }
}

export const demoStore = {
  async login(email: string, password: string, expectedRole?: 'RECRUITER' | 'CANDIDATE'): Promise<AuthResponse> {
    const db = loadDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user || user.password !== password) {
      throw new Error('Invalid email or password.');
    }
    if (expectedRole && user.role !== expectedRole) {
      throw new Error(`This account is registered as ${user.role}. Please use the ${user.role.toLowerCase()} login.`);
    }
    const { password: _pw, ...safeUser } = user;
    return {
      token: `demo-jwt-${user.id}-${Date.now()}`,
      user: safeUser,
    };
  },

  async register(payload: {
    fullName: string;
    email: string;
    password: string;
    role: 'RECRUITER' | 'CANDIDATE';
    companyName?: string;
  }): Promise<AuthResponse> {
    const db = loadDb();
    if (db.users.some((u) => u.email.toLowerCase() === payload.email.toLowerCase())) {
      throw new Error('An account with this email already exists.');
    }
    const newUser: DemoUserRecord = {
      id: `${payload.role.toLowerCase()}-${Date.now()}`,
      fullName: payload.fullName.trim(),
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      role: payload.role,
      companyName: payload.companyName?.trim(),
    };
    db.users.push(newUser);
    saveDb(db);
    const { password: _pw, ...safeUser } = newUser;
    return {
      token: `demo-jwt-${newUser.id}-${Date.now()}`,
      user: safeUser,
    };
  },

  async listRecruiterJobs(): Promise<JobPosting[]> {
    const db = loadDb();
    return db.jobs.map((job) => ({
      ...job,
      applicantCount: db.applications.filter((a) => a.jobId === job.id).length,
    }));
  },

  async createJob(payload: CreateJobPayload, recruiter: AuthUser): Promise<JobPosting> {
    const db = loadDb();
    const slug = payload.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 28);
    const randomSuffix = Math.random().toString(36).slice(2, 7);

    const newJob: JobPosting = {
      id: `job-${Date.now()}`,
      publicToken: `${slug}-${randomSuffix}`,
      title: payload.title.trim(),
      department: payload.department.trim(),
      location: payload.location.trim(),
      employmentType: payload.employmentType,
      description: payload.description.trim(),
      requiredSkills: payload.requiredSkills,
      preferredSkills: payload.preferredSkills,
      minExperienceYears: payload.minExperienceYears,
      educationCriteria: payload.educationCriteria.trim(),
      scoringWeights: payload.scoringWeights,
      extraFields: payload.extraFields,
      retentionDays: payload.retentionDays,
      isActive: true,
      createdAt: new Date().toISOString(),
      recruiterName: recruiter.fullName,
      companyName: recruiter.companyName || 'HireUp Partner',
      applicantCount: 0,
    };
    db.jobs.unshift(newJob);
    saveDb(db);
    return newJob;
  },

  async getPublicJobByToken(token: string): Promise<JobPosting> {
    const db = loadDb();
    const job = db.jobs.find((j) => j.publicToken === token);
    if (!job) {
      throw new Error('Job posting not found or link has expired.');
    }
    return {
      ...job,
      applicantCount: db.applications.filter((a) => a.jobId === job.id).length,
    };
  },

  async submitApplication(
    token: string,
    payload: ApplicationSubmissionPayload,
    candidate: AuthUser
  ): Promise<CandidateApplication> {
    const db = loadDb();
    const job = db.jobs.find((j) => j.publicToken === token);
    if (!job) throw new Error('Job not found.');

    const existing = db.applications.find(
      (a) => a.jobId === job.id && a.candidateId === candidate.id
    );
    if (existing) {
      throw new Error('You have already applied to this job.');
    }

    const fileText = await readBasicTextFromFile(payload.resumeFile);
    const combinedCandidateText = [
      fileText,
      payload.skillsSummary,
      payload.currentRole,
      payload.highestEducation,
      payload.fieldOfStudy,
      payload.institution,
      payload.coverNote,
    ].join(' ');

    const evalResult = evaluateCandidateText({
      resumeText: combinedCandidateText,
      jobDescription: `${job.title} ${job.description} ${job.requiredSkills.join(' ')}`,
      requiredSkills: job.requiredSkills,
      minExperienceYears: job.minExperienceYears,
      yearsOfExperience: payload.yearsOfExperience,
      educationText: `${payload.highestEducation} ${payload.fieldOfStudy} ${payload.institution}`,
      educationCriteria: job.educationCriteria,
      weights: job.scoringWeights,
    });

    const application: CandidateApplication = {
      id: `app-${Date.now()}`,
      jobId: job.id,
      jobTitle: job.title,
      candidateId: candidate.id,
      fullName: payload.fullName.trim(),
      email: payload.email.trim(),
      phoneNumber: payload.phoneNumber.trim(),
      highestEducation: payload.highestEducation.trim(),
      institution: payload.institution.trim(),
      graduationYear: payload.graduationYear.trim(),
      fieldOfStudy: payload.fieldOfStudy.trim(),
      yearsOfExperience: payload.yearsOfExperience,
      currentRole: payload.currentRole.trim(),
      linkedinOrPortfolio: payload.linkedinOrPortfolio.trim(),
      skillsSummary: payload.skillsSummary.trim(),
      coverNote: payload.coverNote.trim(),
      extraFieldResponses: payload.extraFieldResponses,
      resumeFileName: payload.resumeFile.name,
      resumeFileSizeKb: Math.max(1, Math.round(payload.resumeFile.size / 1024)),
      matchCategory: evalResult.matchCategory,
      hiringStatus: evalResult.matchCategory === 'SHORTLISTED' ? 'SHORTLISTED' : 'NEW',
      scoreBreakdown: evalResult.scoreBreakdown,
      matchedSkills: evalResult.matchedSkills,
      missingSkills: evalResult.missingSkills,
      parsedResume: {
        extractedSkills: evalResult.detectedSkills,
        education: [
          `${payload.highestEducation} in ${payload.fieldOfStudy} — ${payload.institution} (${payload.graduationYear})`,
        ],
        experience: [
          `${payload.currentRole || 'Applicant'} (${payload.yearsOfExperience} yrs reported)`,
        ],
        projects: payload.coverNote ? [payload.coverNote.slice(0, 140)] : [],
        certifications: [],
        estimatedYearsExperience: payload.yearsOfExperience,
        parserConfidence: evalResult.detectedSkills.length >= 3 ? 'HIGH' : 'MEDIUM',
        extractionWarnings:
          evalResult.detectedSkills.length < 2
            ? ['Client-side preview parsed limited keywords from binary file; full PyMuPDF/DOCX extraction runs on the FastAPI AI backend.']
            : [],
      },
      recruiterNotes: '',
      reviewHistory: [],
      appliedAt: new Date().toISOString(),
    };

    db.applications.unshift(application);
    saveDb(db);
    return application;
  },

  async listApplicationsForJob(jobId: string): Promise<CandidateApplication[]> {
    const db = loadDb();
    return db.applications
      .filter((a) => a.jobId === jobId)
      .sort((a, b) => b.scoreBreakdown.overallScore - a.scoreBreakdown.overallScore);
  },

  async listCandidateApplications(candidateId: string): Promise<CandidateApplication[]> {
    const db = loadDb();
    return db.applications.filter((a) => a.candidateId === candidateId);
  },

  async updateApplicationReview(
    applicationId: string,
    payload: { hiringStatus: HiringStatus; recruiterNotes: string },
    reviewerName: string
  ): Promise<CandidateApplication> {
    const db = loadDb();
    const idx = db.applications.findIndex((a) => a.id === applicationId);
    if (idx === -1) throw new Error('Application not found.');

    const current = db.applications[idx];
    const updated: CandidateApplication = {
      ...current,
      hiringStatus: payload.hiringStatus,
      recruiterNotes: payload.recruiterNotes,
      reviewHistory: [
        {
          id: `rh-${Date.now()}`,
          reviewerName,
          action:
            current.hiringStatus !== payload.hiringStatus
              ? `Updated status to ${payload.hiringStatus.replace('_', ' ')}`
              : 'Updated recruiter notes',
          note: payload.recruiterNotes,
          previousStatus: current.hiringStatus,
          newStatus: payload.hiringStatus,
          createdAt: new Date().toISOString(),
        },
        ...current.reviewHistory,
      ],
    };

    db.applications[idx] = updated;
    saveDb(db);
    return updated;
  },

  async deleteApplication(applicationId: string): Promise<void> {
    const db = loadDb();
    db.applications = db.applications.filter((a) => a.id !== applicationId);
    saveDb(db);
  },

  async runCandidateAtsCheck(params: {
    resumeFile: File;
    jobDescriptionText: string;
    jobDescriptionFile?: File | null;
    declaredSkills?: string;
    yearsOfExperience?: number;
  }): Promise<AtsCheckResult> {
    const resumeText = `${await readBasicTextFromFile(params.resumeFile)} ${params.declaredSkills || ''}`;
    const jdFromFile = params.jobDescriptionFile
      ? await readBasicTextFromFile(params.jobDescriptionFile)
      : '';
    const fullJd = `${params.jobDescriptionText} ${jdFromFile}`.trim();
    const targetSkills = extractSkillsFromText(fullJd);

    const evalResult = evaluateCandidateText({
      resumeText,
      jobDescription: fullJd,
      requiredSkills: targetSkills,
      minExperienceYears: 2,
      yearsOfExperience: params.yearsOfExperience ?? 2,
      educationText: resumeText,
      educationCriteria: 'Relevant degree or equivalent experience',
      weights: {
        requiredSkillMatch: 40,
        semanticSimilarity: 30,
        relevantExperience: 20,
        qualifications: 10,
      },
    });

    const suggestions: string[] = [];
    if (evalResult.missingSkills.length > 0) {
      suggestions.push(
        `If you genuinely have hands-on experience with ${evalResult.missingSkills.slice(0, 4).join(', ')}, highlight specific projects or outcomes demonstrating them.`
      );
    }
    suggestions.push(
      'Clarify measurable project impact (e.g., API latency improvements, user scale, or test coverage) rather than listing buzzwords.'
    );
    suggestions.push(
      'Use standard section headings (Skills, Experience, Education, Projects, Certifications) and avoid image-only PDFs so ATS parsers read your content accurately.'
    );

    return {
      estimatedScore: evalResult.overallScore,
      matchCategory: evalResult.matchCategory,
      scoreBreakdown: evalResult.scoreBreakdown,
      matchedSkills: evalResult.matchedSkills,
      missingSkills: evalResult.missingSkills,
      parsedResume: {
        extractedSkills: evalResult.detectedSkills,
        education: ['Parsed from uploaded resume'],
        experience: ['Parsed from uploaded resume'],
        projects: [],
        certifications: [],
        estimatedYearsExperience: params.yearsOfExperience ?? 2,
        parserConfidence: evalResult.detectedSkills.length >= 2 ? 'HIGH' : 'MEDIUM',
        extractionWarnings:
          evalResult.detectedSkills.length === 0
            ? ['Browser preview only inspects uncompressed text. Connect the FastAPI service for full PyMuPDF/DOCX extraction.']
            : [],
      },
      suggestions,
      responsibleDisclaimer:
        'Only include skills and experience you genuinely possess. This score is an automated estimate and not a universal score used by every employer or ATS.',
    };
  },
};
