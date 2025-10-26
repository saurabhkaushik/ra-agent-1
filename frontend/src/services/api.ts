import axios from 'axios';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle auth errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ==================== Core API Types ====================

export interface Candidate {
  id: string;
  name: string;
  skills: string[];
  experience: string;
  education: string;
  projects: string[];
  similarity_score?: number;
  relevance_score?: number;
}

export interface JobMatchRequest {
  job_text: string;
}

export interface MatchResponse {
  matches: Candidate[];
  processing_time: number;
}

export interface ExplanationResponse {
  explanation: string;
  candidate_name: string;
  job_title: string;
}

export interface CandidateUpload {
  name: string;
  skills: string[];
  experience: string;
  education: string;
  projects: string[];
}

export interface ScreeningQuestionsRequest {
  candidate_id: string;
  job_text: string;
}

export interface ScreeningQuestionsResponse {
  candidate_id: string;
  candidate_name: string;
  questions: string[];
}

export interface AssessmentAnswer {
  question: string;
  answer: string;
}

export interface QuestionScore {
  question: string;
  score: number;
  feedback: string;
}

export interface AssessmentEvaluationResponse {
  candidate_id: string;
  candidate_name: string;
  job_title: string;
  question_scores: QuestionScore[];
  questions_and_answers?: string;
  average_score: number;
  total_score: number;
  overall_assessment: string;
  strengths: string[];
  areas_for_improvement: string[];
  recommendations: string[];
  hiring_recommendation: string;
}

export interface AssessmentEvaluationRequest {
  candidate_id: string;
  job_text: string;
  answers: AssessmentAnswer[];
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface CandidateReference {
  id: string;
  name: string;
  skills: string[];
  experience: string;
  similarity_score: number;
}

export interface ChatRequest {
  query: string;
  chat_history: ChatMessage[];
  top_k?: number;
}

export interface ChatResponse {
  response: string;
  relevant_candidates: CandidateReference[];
  query: string;
  is_candidate_search: boolean;
}

// ==================== Profile Management ====================

export interface ProfileSearchResult {
  id: string;
  name: string;
  skills: string[];
  experience: string;
  profile_summary: string;
  similarity_score: number;
}

export interface ProfileSearchResponse {
  profiles: ProfileSearchResult[];
  total_count: number;
  query: string;
}

export interface ProfileListItem {
  id: string;
  name: string;
  skills: string[];
  experience: string;
  profile_summary: string;
}

export interface ProfileListResponse {
  profiles: ProfileListItem[];
  total_count: number;
  limit: number;
  offset: number;
  has_more: boolean;
}

export interface ProfileDetails {
  id: string;
  name: string;
  skills: string[];
  experience: string;
  education: string;
  full_profile: string;
}

// ==================== Job Description Management ====================

export interface JobDescription {
  id: number;
  title: string;
  company: string;
  description: string;
  requirements?: string;
  location?: string;
  salary_range?: string;
  employment_type?: string;
  experience_level?: string;
  skills_required?: string[];
  benefits?: string;
  created_by: number;
  created_at: string;
  updated_at: string;
  is_active: boolean;
}

export interface JobDescriptionCreate {
  title: string;
  company: string;
  description: string;
  requirements?: string;
  location?: string;
  salary_range?: string;
  employment_type?: string;
  experience_level?: string;
  skills_required?: string[];
  benefits?: string;
}

export interface JobDescriptionUpdate {
  title?: string;
  company?: string;
  description?: string;
  requirements?: string;
  location?: string;
  salary_range?: string;
  employment_type?: string;
  experience_level?: string;
  skills_required?: string[];
  benefits?: string;
  is_active?: boolean;
}

export interface JobDescriptionListResponse {
  job_descriptions: JobDescription[];
  total_count: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface JobDescriptionSearchParams {
  page?: number;
  page_size?: number;
  search?: string;
  company?: string;
  location?: string;
  employment_type?: string;
  experience_level?: string;
  is_active?: boolean;
}

// ==================== Auth Types ====================

export type UserRole = 'recruiter' | 'manager' | 'admin';

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  active: boolean;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
  role: UserRole;
}

export interface UserUpdate {
  email?: string;
  password?: string;
  full_name?: string;
  role?: UserRole;
  active?: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface ActivityLog {
  id: number;
  user_id: number;
  action: string;
  entity_type?: string;
  entity_id?: string;
  timestamp: string;
  metadata_json?: string;
  ip_address?: string;
  user_agent?: string;
  user_email?: string;
  user_name?: string;
}

export interface AdminStats {
  total_users: number;
  active_users: number;
  total_activities: number;
  activities_today: number;
  users_by_role: Record<string, number>;
  recent_activities: ActivityLog[];
}

export interface UserListResponse {
  users: User[];
  total_count: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ActivityLogListResponse {
  activity_logs: ActivityLog[];
  total_count: number;
  page: number;
  page_size: number;
  total_pages: number;
}

// ==================== Dashboard Analytics ====================

export interface DashboardStats {
  candidate_analytics: {
    total_candidates: number;
    candidates_with_skills: number;
    avg_skills_per_candidate: number;
    top_skills: Record<string, number>;
    experience_distribution: Record<string, number>;
    education_levels: Record<string, number>;
  };
  user_analytics: {
    total_users: number;
    active_users: number;
    users_by_role: Record<string, number>;
  };
  activity_analytics: {
    total_activities: number;
    recent_activities_30d: number;
    recent_activities_7d: number;
    activity_by_type: Record<string, number>;
  };
  chat_analytics: {
    total_chat_queries: number;
    queries_today: number;
    avg_response_time: number;
    popular_query_types: {
      skill_searches: number;
      experience_searches: number;
      location_searches: number;
      general_queries: number;
    };
  };
  system_health: {
    database_connected: boolean;
    vector_store_accessible: boolean;
    api_responsive: boolean;
    last_updated: string;
  };
  legacy_stats: {
    total_candidates: number;
    jobs_matched: number;
    avg_match_score: number;
    success_rate: number;
  };
}

// ==================== Core API Functions ====================

export const findMatches = async (jobText: string): Promise<MatchResponse> => {
  try {
    const response = await apiClient.post<MatchResponse>('/api/match', {
      job_text: jobText,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to find matches. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const getExplanation = async (candidateId: string): Promise<ExplanationResponse> => {
  try {
    const response = await apiClient.get<ExplanationResponse>(`/api/explain/${candidateId}`);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to get explanation. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const getAllCandidates = async (): Promise<Candidate[]> => {
  try {
    const response = await apiClient.get<{candidates: Candidate[], total: number}>('/api/candidates');
    return response.data.candidates || [];
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to fetch candidates. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

// Recruitment Portal API interfaces
export interface RecruitmentPortal {
  id: string;
  name: string;
  description: string;
  is_available: boolean;
}

export interface ProfileResult {
  id: string;
  name: string;
  title: string;
  company: string;
  location: string;
  experience: string;
  skills: string[];
  education: string;
  profile_url: string;
  match_score: number;
  portal: string;
  summary: string;
  last_active: string;
  profile_image?: string;
}

export interface ProfileSearchRequest {
  job_description: string;
  portal_ids: string[];
  filters?: Record<string, any>;
}

export interface RecruitmentPortalSearchResponse {
  success: boolean;
  profiles: ProfileResult[];
  total: number;
  search_criteria: {
    job_description: string;
    portals: string[];
    filters: Record<string, any>;
  };
}

// Recruitment Portal API functions
export const getAvailablePortals = async (): Promise<RecruitmentPortal[]> => {
  try {
    const response = await apiClient.get<{portals: RecruitmentPortal[], total: number}>('/api/recruitment-portals');
    return response.data.portals || [];
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to fetch available portals. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const searchProfiles = async (request: ProfileSearchRequest): Promise<RecruitmentPortalSearchResponse> => {
  try {
    const formData = new FormData();
    formData.append('job_description', request.job_description);
    formData.append('portal_ids', JSON.stringify(request.portal_ids));
    formData.append('filters', JSON.stringify(request.filters || {}));

    const response = await apiClient.post<RecruitmentPortalSearchResponse>('/api/recruitment-portals/search', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to search profiles. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const searchSinglePortal = async (portalId: string, jobDescription: string, filters?: Record<string, any>): Promise<RecruitmentPortalSearchResponse> => {
  try {
    const formData = new FormData();
    formData.append('job_description', jobDescription);
    formData.append('filters', JSON.stringify(filters || {}));

    const response = await apiClient.post<RecruitmentPortalSearchResponse>(`/api/recruitment-portals/search/${portalId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || `Failed to search ${portalId} portal. Please try again.`
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const addProfileToCandidates = async (profileData: ProfileResult): Promise<{success: boolean, message: string, candidate_id: string, total_candidates: number}> => {
  try {
    // Convert ProfileResult to the format expected by the backend
    const candidateData = {
      name: profileData.name,
      title: profileData.title,
      company: profileData.company,
      location: profileData.location,
      experience: profileData.experience,
      skills: profileData.skills,
      education: profileData.education,
      summary: profileData.summary,
      profile_url: profileData.profile_url,
      portal: profileData.portal
    };
    
    const response = await apiClient.post<{success: boolean, message: string, candidate_id: string, total_candidates: number}>('/api/recruitment-portals/add-candidate', candidateData);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to add profile to candidates. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const uploadCandidate = async (candidate: CandidateUpload): Promise<{ message: string; candidate_id: string; total_candidates: number }> => {
  try {
    const response = await apiClient.post<{ message: string; candidate_id: string; total_candidates: number }>('/api/candidates', candidate);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to upload candidate. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const bulkUploadCandidates = async (files: File[]): Promise<{
  message: string;
  results: Array<{ file: string; success: boolean; candidate?: any; error?: string }>;
  total_processed: number;
  successful: number;
  failed: number;
}> => {
  try {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    const response = await apiClient.post('/api/candidates/bulk-upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to upload candidates. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const uploadResume = async (file: File, name: string): Promise<{
  message: string;
  candidate_id: string;
  filename: string;
  extracted_text_length: number;
  parsed_data: any;
  total_candidates: number;
}> => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', name);

    const response = await apiClient.post('/api/candidates/upload-resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to upload resume. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const scrapeProfileUrl = async (url: string, name?: string): Promise<{
  message: string;
  candidate_id: string;
  filename: string;
  extracted_text_length: number;
  parsed_data: any;
  platform: string;
  url: string;
  total_candidates: number;
}> => {
  try {
    const formData = new FormData();
    formData.append('url', url);
    if (name) {
      formData.append('name', name);
    }

    const response = await apiClient.post('/api/candidates/scrape-url', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to scrape profile. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const getScreeningQuestions = async (candidateId: string, jobText: string): Promise<ScreeningQuestionsResponse> => {
  try {
    const response = await apiClient.post<ScreeningQuestionsResponse>('/api/screening-questions', {
      candidate_id: candidateId,
      job_text: jobText,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to generate screening questions. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const evaluateAssessment = async (request: AssessmentEvaluationRequest): Promise<AssessmentEvaluationResponse> => {
  try {
    const response = await apiClient.post<AssessmentEvaluationResponse>('/api/evaluate-assessment', request);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to evaluate assessment. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const sendChatMessage = async (
  query: string,
  chatHistory: ChatMessage[] = [],
  topK: number = 5
): Promise<ChatResponse> => {
  try {
    const response = await apiClient.post<ChatResponse>('/api/chat', {
      query: query,
      chat_history: chatHistory,
      top_k: topK,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to process chat message. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

// ==================== Profile Management API Functions ====================

export const searchCandidateProfiles = async (
  query: string,
  limit: number = 10,
  minSimilarity: number = 0.0
): Promise<ProfileSearchResponse> => {
  try {
    const response = await apiClient.get<ProfileSearchResponse>('/api/profiles/search', {
      params: { query, limit, min_similarity: minSimilarity }
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to search profiles. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const listAllProfiles = async (
  limit: number = 50,
  offset: number = 0
): Promise<ProfileListResponse> => {
  try {
    const response = await apiClient.get<ProfileListResponse>('/api/profiles/list', {
      params: { limit, offset }
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to list profiles. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const getProfileDetails = async (profileId: string): Promise<ProfileDetails> => {
  try {
    const response = await apiClient.get<ProfileDetails>(`/api/profiles/${profileId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching profile details:', error);
    throw error;
  }
};

// ==================== Job Description API Functions ====================

export const createJobDescription = async (jobDescription: JobDescriptionCreate): Promise<JobDescription> => {
  try {
    const response = await apiClient.post<JobDescription>('/api/job-descriptions', jobDescription);
    return response.data;
  } catch (error) {
    console.error('Error creating job description:', error);
    throw error;
  }
};

export const getJobDescriptions = async (params: JobDescriptionSearchParams = {}): Promise<JobDescriptionListResponse> => {
  try {
    const response = await apiClient.get<JobDescriptionListResponse>('/api/job-descriptions', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching job descriptions:', error);
    throw error;
  }
};

export const getJobDescription = async (id: number): Promise<JobDescription> => {
  try {
    const response = await apiClient.get<JobDescription>(`/api/job-descriptions/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching job description:', error);
    throw error;
  }
};

export const updateJobDescription = async (id: number, jobDescription: JobDescriptionUpdate): Promise<JobDescription> => {
  try {
    const response = await apiClient.put<JobDescription>(`/api/job-descriptions/${id}`, jobDescription);
    return response.data;
  } catch (error) {
    console.error('Error updating job description:', error);
    throw error;
  }
};

export const deleteJobDescription = async (id: number): Promise<void> => {
  try {
    await apiClient.delete(`/api/job-descriptions/${id}`);
  } catch (error) {
    console.error('Error deleting job description:', error);
    throw error;
  }
};

export const toggleJobDescriptionActive = async (id: number): Promise<{ message: string; is_active: boolean }> => {
  try {
    const response = await apiClient.post<{ message: string; is_active: boolean }>(`/api/job-descriptions/${id}/toggle-active`);
    return response.data;
  } catch (error) {
    console.error('Error toggling job description status:', error);
    throw error;
  }
};

// ==================== Auth API Functions ====================

export const register = async (data: RegisterRequest): Promise<AuthResponse> => {
  try {
    const response = await apiClient.post<AuthResponse>('/auth/register', data);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Registration failed. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const login = async (data: LoginRequest): Promise<AuthResponse> => {
  try {
    const response = await apiClient.post<AuthResponse>('/auth/login', data);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Login failed. Please check your credentials.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const logout = async (): Promise<void> => {
  try {
    await apiClient.post('/auth/logout');
  } catch (error) {
    console.error('Logout error:', error);
  } finally {
    localStorage.removeItem('token');
  }
};

export const getCurrentUser = async (): Promise<User> => {
  try {
    const response = await apiClient.get<User>('/auth/me');
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to get user information.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

// ==================== Admin API Functions ====================

export const getAdminStats = async (): Promise<AdminStats> => {
  try {
    const response = await apiClient.get<AdminStats>('/admin/stats');
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to get admin statistics.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const getUsers = async (page: number = 1, pageSize: number = 10): Promise<UserListResponse> => {
  try {
    const response = await apiClient.get<UserListResponse>('/admin/users', {
      params: { page, page_size: pageSize }
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to get users.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const createUser = async (userData: RegisterRequest): Promise<User> => {
  try {
    const response = await apiClient.post<User>('/admin/users', userData);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to create user.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const updateUser = async (userId: number, userData: UserUpdate): Promise<User> => {
  try {
    const response = await apiClient.put<User>(`/admin/users/${userId}`, userData);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to update user.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const deleteUser = async (userId: number): Promise<void> => {
  try {
    await apiClient.delete(`/admin/users/${userId}`);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to delete user.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const getActivityLogs = async (page: number = 1, pageSize: number = 10): Promise<ActivityLogListResponse> => {
  try {
    const response = await apiClient.get<ActivityLogListResponse>('/admin/activity', {
      params: { page, page_size: pageSize }
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to get activity logs.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

// ==================== Dashboard Analytics API Functions ====================

export const getDashboardStats = async (): Promise<DashboardStats> => {
  try {
    const response = await apiClient.get<DashboardStats>('/api/stats');
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to get dashboard statistics.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

// ============= Assessment Report Interfaces =============

export interface QuestionScoreData {
  question: string;
  answer: string;
  score: number;
  feedback: string;
}

export interface AssessmentReport {
  id: number;
  candidate_name: string;
  candidate_id?: string;
  job_title: string;
  job_description: string;
  average_score: string;
  total_score: string;
  hiring_recommendation: string;
  question_scores: QuestionScoreData[];
  questions_and_answers?: string;
  overall_assessment: string;
  strengths?: string[];
  areas_for_improvement?: string[];
  recommendations?: string[];
  created_by: number;
  created_at: string;
  updated_at: string;
  is_active: boolean;
}

export interface AssessmentReportCreate {
  candidate_name: string;
  candidate_id?: string;
  job_title: string;
  job_description: string;
  average_score: string;
  total_score: string;
  hiring_recommendation: string;
  question_scores: QuestionScoreData[];
  questions_and_answers?: string;
  overall_assessment: string;
  strengths?: string[];
  areas_for_improvement?: string[];
  recommendations?: string[];
}

export interface AssessmentReportUpdate {
  candidate_name?: string;
  candidate_id?: string;
  job_title?: string;
  job_description?: string;
  average_score?: string;
  total_score?: string;
  hiring_recommendation?: string;
  question_scores?: QuestionScoreData[];
  overall_assessment?: string;
  strengths?: string[];
  areas_for_improvement?: string[];
  recommendations?: string[];
}

export interface AssessmentReportListResponse {
  reports: AssessmentReport[];
  total: number;
  page: number;
  size: number;
  total_pages: number;
}

export interface AssessmentReportSearchParams {
  candidate_name?: string;
  job_title?: string;
  hiring_recommendation?: string;
  min_score?: number;
  max_score?: number;
  page?: number;
  size?: number;
}

export interface AssessmentStats {
  total_reports: number;
  recommendation_distribution: Record<string, number>;
  average_scores_by_recommendation: Record<string, number>;
}

// ============= Assessment Report API Functions =============

export const createAssessmentReport = async (reportData: AssessmentReportCreate): Promise<AssessmentReport> => {
  try {
    const response = await apiClient.post('/api/assessment-reports', reportData);
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 401) {
      throw new Error('Authentication required. Please log in.');
    }
    throw new Error(
      error.response?.data?.detail || 'Failed to create assessment report.'
    );
  }
};

export const getAssessmentReports = async (
  params: AssessmentReportSearchParams = {}
): Promise<AssessmentReportListResponse> => {
  try {
    const response = await apiClient.get('/api/assessment-reports', { params });
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 401) {
      throw new Error('Authentication required. Please log in.');
    }
    throw new Error(
      error.response?.data?.detail || 'Failed to fetch assessment reports.'
    );
  }
};

export const getAssessmentReport = async (reportId: number): Promise<AssessmentReport> => {
  try {
    const response = await apiClient.get(`/api/assessment-reports/${reportId}`);
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 401) {
      throw new Error('Authentication required. Please log in.');
    }
    if (error.response?.status === 404) {
      throw new Error('Assessment report not found.');
    }
    throw new Error(
      error.response?.data?.detail || 'Failed to fetch assessment report.'
    );
  }
};

export const updateAssessmentReport = async (
  reportId: number,
  reportData: AssessmentReportUpdate
): Promise<AssessmentReport> => {
  try {
    const response = await apiClient.put(`/api/assessment-reports/${reportId}`, reportData);
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 401) {
      throw new Error('Authentication required. Please log in.');
    }
    if (error.response?.status === 404) {
      throw new Error('Assessment report not found.');
    }
    throw new Error(
      error.response?.data?.detail || 'Failed to update assessment report.'
    );
  }
};

export const deleteAssessmentReport = async (reportId: number): Promise<void> => {
  try {
    await apiClient.delete(`/api/assessment-reports/${reportId}`);
  } catch (error: any) {
    if (error.response?.status === 401) {
      throw new Error('Authentication required. Please log in.');
    }
    if (error.response?.status === 404) {
      throw new Error('Assessment report not found.');
    }
    throw new Error(
      error.response?.data?.detail || 'Failed to delete assessment report.'
    );
  }
};

export const getReportsByCandidate = async (candidateId: string): Promise<AssessmentReport[]> => {
  try {
    const response = await apiClient.get(`/api/assessment-reports/candidate/${candidateId}`);
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 401) {
      throw new Error('Authentication required. Please log in.');
    }
    throw new Error(
      error.response?.data?.detail || 'Failed to fetch candidate reports.'
    );
  }
};

export const getAssessmentStats = async (): Promise<AssessmentStats> => {
  try {
    const response = await apiClient.get('/api/assessment-reports/stats/summary');
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 401) {
      throw new Error('Authentication required. Please log in.');
    }
    throw new Error(
      error.response?.data?.detail || 'Failed to fetch assessment statistics.'
    );
  }
};