import { create } from 'zustand';
import { findMatches, getExplanation, type CandidateMatch } from '../services/api';

interface MatchState {
  jobText: string;
  matches: CandidateMatch[];
  loading: boolean;
  error: string | null;
  selectedCandidate: CandidateMatch | null;
  explanation: string | null;
  explanationLoading: boolean;
  processingTime: number | null;
  
  setJobText: (text: string) => void;
  fetchMatches: (jobText: string) => Promise<void>;
  fetchExplanation: (candidateId: string) => Promise<void>;
  clearResults: () => void;
  setSelectedCandidate: (candidate: CandidateMatch | null) => void;
  closeExplanation: () => void;
}

export const useMatchStore = create<MatchState>((set, get) => ({
  jobText: '',
  matches: [],
  loading: false,
  error: null,
  selectedCandidate: null,
  explanation: null,
  explanationLoading: false,
  processingTime: null,
  
  setJobText: (text: string) => {
    set({ jobText: text, error: null });
  },
  
  fetchMatches: async (jobText: string) => {
    set({ loading: true, error: null, matches: [] });
    try {
      const response = await findMatches(jobText);
      set({ 
        matches: response.matches, 
        loading: false,
        processingTime: response.processing_time 
      });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'An error occurred',
        loading: false 
      });
    }
  },
  
  fetchExplanation: async (candidateId: string) => {
    set({ explanationLoading: true, error: null });
    try {
      const response = await getExplanation(candidateId);
      set({ 
        explanation: response.explanation,
        explanationLoading: false 
      });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to get explanation',
        explanationLoading: false 
      });
    }
  },
  
  clearResults: () => {
    set({ 
      matches: [], 
      error: null, 
      selectedCandidate: null,
      explanation: null,
      processingTime: null
    });
  },
  
  setSelectedCandidate: (candidate: CandidateMatch | null) => {
    set({ selectedCandidate: candidate, explanation: null });
    if (candidate) {
      get().fetchExplanation(candidate.id);
    }
  },
  
  closeExplanation: () => {
    set({ selectedCandidate: null, explanation: null });
  },
}));

