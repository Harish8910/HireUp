import { apiClient } from './apiClient';
import { demoStore } from './demoStore';
import type {
  ApplicationSubmissionPayload,
  AtsCheckResult,
  AuthResponse,
  AuthUser,
  CandidateApplication,
  CreateJobPayload,
  HiringStatus,
  JobPosting,
} from '../types';

export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false';

export const authService = {
  async login(
    email: string,
    password: string,
    expectedRole?: 'RECRUITER' | 'CANDIDATE'
  ): Promise<AuthResponse> {
    if (USE_MOCK_API) {
      return demoStore.login(email, password, expectedRole);
    }
    const { data } = await apiClient.post<AuthResponse>('/auth/login', { email, password });
    if (expectedRole && data.user.role !== expectedRole) {
      throw new Error(`Account role is ${data.user.role}, expected ${expectedRole}.`);
    }
    return data;
  },

  async register(payload: {
    fullName: string;
    email: string;
    password: string;
    role: 'RECRUITER' | 'CANDIDATE';
    companyName?: string;
  }): Promise<AuthResponse> {
    if (USE_MOCK_API) {
      return demoStore.register(payload);
    }
    const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
    return data;
  },
};

export const jobService = {
  async listRecruiterJobs(): Promise<JobPosting[]> {
    if (USE_MOCK_API) {
      return demoStore.listRecruiterJobs();
    }
    const { data } = await apiClient.get<JobPosting[]>('/recruiter/jobs');
    return data;
  },

  async createJob(payload: CreateJobPayload, recruiter: AuthUser): Promise<JobPosting> {
    if (USE_MOCK_API) {
      return demoStore.createJob(payload, recruiter);
    }
    const { data } = await apiClient.post<JobPosting>('/recruiter/jobs', payload);
    return data;
  },

  async getPublicJobByToken(token: string): Promise<JobPosting> {
    if (USE_MOCK_API) {
      return demoStore.getPublicJobByToken(token);
    }
    const { data } = await apiClient.get<JobPosting>(`/jobs/public/${token}`);
    return data;
  },
};

export const applicationService = {
  async submitApplication(
    token: string,
    payload: ApplicationSubmissionPayload,
    candidate: AuthUser
  ): Promise<CandidateApplication> {
    if (USE_MOCK_API) {
      return demoStore.submitApplication(token, payload, candidate);
    }
    const formData = new FormData();
    formData.append('resume', payload.resumeFile);
    formData.append(
      'details',
      new Blob(
        [
          JSON.stringify({
            fullName: payload.fullName,
            email: payload.email,
            phoneNumber: payload.phoneNumber,
            highestEducation: payload.highestEducation,
            institution: payload.institution,
            graduationYear: payload.graduationYear,
            fieldOfStudy: payload.fieldOfStudy,
            yearsOfExperience: payload.yearsOfExperience,
            currentRole: payload.currentRole,
            linkedinOrPortfolio: payload.linkedinOrPortfolio,
            skillsSummary: payload.skillsSummary,
            coverNote: payload.coverNote,
            extraFieldResponses: payload.extraFieldResponses,
          }),
        ],
        { type: 'application/json' }
      )
    );
    const { data } = await apiClient.post<CandidateApplication>(
      `/applications/apply/${token}`,
      formData
    );
    return data;
  },

  async listApplicationsForJob(jobId: string): Promise<CandidateApplication[]> {
    if (USE_MOCK_API) {
      return demoStore.listApplicationsForJob(jobId);
    }
    const { data } = await apiClient.get<CandidateApplication[]>(
      `/recruiter/jobs/${jobId}/applications`
    );
    return data;
  },

  async listMyApplications(candidateId: string): Promise<CandidateApplication[]> {
    if (USE_MOCK_API) {
      return demoStore.listCandidateApplications(candidateId);
    }
    const { data } = await apiClient.get<CandidateApplication[]>('/candidate/applications');
    return data;
  },

  async updateApplicationReview(
    applicationId: string,
    payload: { hiringStatus: HiringStatus; recruiterNotes: string },
    reviewerName: string
  ): Promise<CandidateApplication> {
    if (USE_MOCK_API) {
      return demoStore.updateApplicationReview(applicationId, payload, reviewerName);
    }
    const { data } = await apiClient.patch<CandidateApplication>(
      `/recruiter/applications/${applicationId}/review`,
      payload
    );
    return data;
  },

  async deleteApplication(applicationId: string): Promise<void> {
    if (USE_MOCK_API) {
      return demoStore.deleteApplication(applicationId);
    }
    await apiClient.delete(`/recruiter/applications/${applicationId}`);
  },
};

export const candidateService = {
  async checkAtsScore(params: {
    resumeFile: File;
    jobDescriptionText: string;
    jobDescriptionFile?: File | null;
    declaredSkills?: string;
    yearsOfExperience?: number;
  }): Promise<AtsCheckResult> {
    if (USE_MOCK_API) {
      return demoStore.runCandidateAtsCheck(params);
    }
    const formData = new FormData();
    formData.append('resume', params.resumeFile);
    formData.append('jobDescriptionText', params.jobDescriptionText);
    if (params.jobDescriptionFile) {
      formData.append('jobDescriptionFile', params.jobDescriptionFile);
    }
    const { data } = await apiClient.post<AtsCheckResult>('/candidate/ats-check', formData);
    return data;
  },
};
