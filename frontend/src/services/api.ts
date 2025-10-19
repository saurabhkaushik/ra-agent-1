import axios from 'axios';
import { API_BASE_URL } from '../config/api';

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
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ==================== Auth Types ====================

export type UserRole = 'recruiter' | 'manager' | 'admin';

export interface User {
  id: number;
  email: string;
  full_name?: string;
  role: UserRole;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name?: string;
  role?: UserRole;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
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

// ==================== Candidate Types ====================

export interface CandidateMatch {
  id: string;
  name: string;
  skills: string[];
  experience: string;
  education?: string;
  projects?: string[];
  relevance_score: number;
  similarity_score?: number;
}

export interface MatchResponse {
  matches: CandidateMatch[];
  processing_time: number;
}

export interface ExplanationResponse {
  candidate_id: string;
  explanation: string;
}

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

export const getExplanation = async (
  candidateId: string
): Promise<ExplanationResponse> => {
  try {
    const response = await apiClient.get<ExplanationResponse>(
      `/api/explain/${candidateId}`
    );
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

export const checkHealth = async (): Promise<any> => {
  try {
    const response = await apiClient.get('/health');
    return response.data;
  } catch (error) {
    throw new Error('Backend is not available.');
  }
};

export interface CandidateUpload {
  name: string;
  skills: string[];
  experience: string;
  education: string;
  projects: string[];
}

export const uploadCandidate = async (candidate: CandidateUpload): Promise<any> => {
  try {
    const response = await apiClient.post('/api/candidates', candidate);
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

export const getAllCandidates = async (): Promise<any> => {
  try {
    const response = await apiClient.get('/api/candidates');
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to fetch candidates. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const uploadResume = async (file: File, name: string): Promise<any> => {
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

export const scrapeProfileUrl = async (url: string, name?: string): Promise<any> => {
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

export const updateCandidate = async (candidateId: string, candidate: CandidateUpload): Promise<any> => {
  try {
    const response = await apiClient.put(`/api/candidates/${candidateId}`, candidate);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to update candidate. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export const deleteCandidate = async (candidateId: string): Promise<any> => {
  try {
    const response = await apiClient.delete(`/api/candidates/${candidateId}`);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to delete candidate. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export interface DashboardStats {
  total_candidates: number;
  jobs_matched: number;
  avg_match_score: number;
  success_rate: number;
}

export const getDashboardStats = async (): Promise<DashboardStats> => {
  try {
    const response = await apiClient.get<DashboardStats>('/api/stats');
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to fetch dashboard stats. Please try again.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

export interface ScreeningQuestionsResponse {
  candidate_id: string;
  candidate_name: string;
  questions: string[];
}

export const getScreeningQuestions = async (
  candidateId: string,
  jobText: string
): Promise<ScreeningQuestionsResponse> => {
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

export interface AssessmentAnswer {
  question: string;
  answer: string;
}

export interface QuestionScore {
  question: string;
  answer: string;
  score: number;
  feedback: string;
}

export interface AssessmentEvaluationResponse {
  candidate_id: string;
  candidate_name: string;
  job_title: string;
  question_scores: QuestionScore[];
  average_score: number;
  total_score: number;
  overall_assessment: string;
  strengths: string[];
  areas_for_improvement: string[];
  recommendations: string[];
  hiring_recommendation: string;
}

export const evaluateAssessment = async (
  candidateId: string,
  jobText: string,
  answers: AssessmentAnswer[]
): Promise<AssessmentEvaluationResponse> => {
  try {
    const response = await apiClient.post<AssessmentEvaluationResponse>('/api/evaluate-assessment', {
      candidate_id: candidateId,
      job_text: jobText,
      answers: answers,
    });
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

export interface ChatResponse {
  response: string;
  relevant_candidates: CandidateReference[];
  query: string;
}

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
    // Ignore errors on logout
    console.error('Logout error:', error);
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

export interface UserListResponse {
  users: User[];
  total: number;
  limit: number;
  offset: number;
}

export const getUsers = async (
  limit: number = 50,
  offset: number = 0,
  role?: UserRole,
  active?: boolean,
  search?: string
): Promise<UserListResponse> => {
  try {
    const params: any = { limit, offset };
    if (role) params.role = role;
    if (active !== undefined) params.active = active;
    if (search) params.search = search;
    
    const response = await apiClient.get<UserListResponse>('/admin/users', { params });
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

export const createUser = async (data: RegisterRequest): Promise<User> => {
  try {
    const response = await apiClient.post<User>('/admin/users', data);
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

export const updateUser = async (userId: number, data: Partial<RegisterRequest> & { active?: boolean }): Promise<User> => {
  try {
    const response = await apiClient.put<User>(`/admin/users/${userId}`, data);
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

export interface ActivityLogListResponse {
  activities: ActivityLog[];
  total: number;
  limit: number;
  offset: number;
}

export const getActivityLogs = async (
  limit: number = 100,
  offset: number = 0,
  userId?: number,
  action?: string,
  entityType?: string,
  startDate?: string,
  endDate?: string
): Promise<ActivityLogListResponse> => {
  try {
    const params: any = { limit, offset };
    if (userId) params.user_id = userId;
    if (action) params.action = action;
    if (entityType) params.entity_type = entityType;
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    
    const response = await apiClient.get<ActivityLogListResponse>('/admin/activity', { params });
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

// Profile Search and Listing APIs
export interface ProfileSearchResult {
  id: string;
  name: string;
  skills: string[];
  experience: string;
  similarity_score: number;
  profile_summary: string;
}

export interface ProfileSearchResponse {
  profiles: ProfileSearchResult[];
  total_found: number;
  query: string;
  limit: number;
  min_similarity: number;
}

export interface ProfileListItem {
  id: string;
  name: string;
  skills: string[];
  experience: string;
  education: string;
  profile_summary: string;
  created_at: string;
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
  created_at: string;
  metadata: any;
}

export const searchProfiles = async (
  query: string = "",
  limit: number = 20,
  minSimilarity: number = 0.0
): Promise<ProfileSearchResponse> => {
  try {
    const params = { query, limit, min_similarity: minSimilarity };
    const response = await apiClient.get<ProfileSearchResponse>('/api/profiles/search', { params });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to search profiles.'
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
    const params = { limit, offset };
    const response = await apiClient.get<ProfileListResponse>('/api/profiles/list', { params });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to list profiles.'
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
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail || 'Failed to get profile details.'
      );
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

