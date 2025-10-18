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

