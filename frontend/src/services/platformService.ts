import { apiClient } from './apiClient';
import { supabase } from './supabaseClient';
import type {
  ApplicationSubmissionPayload,
  AtsCheckResult,
  AuthUser,
  CandidateApplication,
  CreateJobPayload,
  HiringStatus,
  JobPosting,
  UserRole,
} from '../types';

function mapSupabaseUserToAuthUser(user: {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}): AuthUser {
  const meta = user.user_metadata ?? {};
  const role = meta.role === 'RECRUITER' ? 'RECRUITER' : 'CANDIDATE';
  return {
    id: user.id,
    email: user.email ?? '',
    fullName: typeof meta.full_name === 'string' ? meta.full_name : user.email ?? 'User',
    role,
    companyName: typeof meta.company_name === 'string' ? meta.company_name : undefined,
  };
}

export const authService = {
  async login(
    email: string,
    password: string,
    expectedRole?: UserRole
  ): Promise<AuthUser> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      throw new Error(error.message);
    }
    if (!data.user) {
      throw new Error('Authentication did not return a user session.');
    }

    const mapped = mapSupabaseUserToAuthUser(data.user);
    if (expectedRole && mapped.role !== expectedRole) {
      await supabase.auth.signOut();
      throw new Error(
        `This account is registered as ${mapped.role}. Please sign in through the ${mapped.role.toLowerCase()} portal.`
      );
    }

    return mapped;
  },

  async register(payload: {
    fullName: string;
    email: string;
    password: string;
    role: UserRole;
    companyName?: string;
  }): Promise<{ user: AuthUser; requiresEmailConfirmation: boolean }> {
    const { data, error } = await supabase.auth.signUp({
      email: payload.email.trim(),
      password: payload.password,
      options: {
        data: {
          full_name: payload.fullName.trim(),
          role: payload.role,
          company_name: payload.companyName?.trim() || null,
        },
      },
    });

    if (error) {
      throw new Error(error.message);
    }
    if (!data.user) {
      throw new Error('Registration failed. Please try again.');
    }

    return {
      user: mapSupabaseUserToAuthUser(data.user),
      requiresEmailConfirmation: !data.session,
    };
  },

  async logout(): Promise<void> {
    await supabase.auth.signOut();
  },

  mapSupabaseUserToAuthUser,
};

export const jobService = {
  async listRecruiterJobs(): Promise<JobPosting[]> {
    const { data } = await apiClient.get<JobPosting[]>('/recruiter/jobs');
    return data;
  },

  async createJob(payload: CreateJobPayload, _recruiter: AuthUser): Promise<JobPosting> {
    const { data } = await apiClient.post<JobPosting>('/recruiter/jobs', payload);
    return data;
  },

  async getPublicJobByToken(token: string): Promise<JobPosting> {
    const { data } = await apiClient.get<JobPosting>(`/jobs/public/${token}`);
    return data;
  },
};

export const applicationService = {
  async submitApplication(
    token: string,
    payload: ApplicationSubmissionPayload,
    _candidate: AuthUser
  ): Promise<CandidateApplication> {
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
    const { data } = await apiClient.get<CandidateApplication[]>(
      `/recruiter/jobs/${jobId}/applications`
    );
    return data;
  },

  async listMyApplications(_candidateId: string): Promise<CandidateApplication[]> {
    const { data } = await apiClient.get<CandidateApplication[]>('/candidate/applications');
    return data;
  },

  async updateApplicationReview(
    applicationId: string,
    payload: { hiringStatus: HiringStatus; recruiterNotes: string },
    _reviewerName: string
  ): Promise<CandidateApplication> {
    const { data } = await apiClient.patch<CandidateApplication>(
      `/recruiter/applications/${applicationId}/review`,
      payload
    );
    return data;
  },

  async deleteApplication(applicationId: string): Promise<void> {
    await apiClient.delete(`/recruiter/applications/${applicationId}`);
  },

  async downloadResume(applicationId: string, fallbackFileName: string): Promise<void> {
    const response = await apiClient.get(`/recruiter/applications/${applicationId}/resume`, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fallbackFileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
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
    const formData = new FormData();
    formData.append('resume', params.resumeFile);
    formData.append('jobDescriptionText', params.jobDescriptionText);
    if (params.jobDescriptionFile) {
      formData.append('jobDescriptionFile', params.jobDescriptionFile);
    }
    if (params.declaredSkills) {
      formData.append('declaredSkills', params.declaredSkills);
    }
    if (params.yearsOfExperience !== undefined) {
      formData.append('yearsOfExperience', String(params.yearsOfExperience));
    }
    const { data } = await apiClient.post<AtsCheckResult>('/candidate/ats-check', formData);
    return data;
  },
};
