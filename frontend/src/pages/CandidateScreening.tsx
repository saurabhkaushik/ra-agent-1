import { useState, useEffect } from 'react';
import { Search, Loader2, ClipboardList, AlertCircle } from 'lucide-react';
import { getAllCandidates, getScreeningQuestions, type ScreeningQuestionsResponse } from '../services/api';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';

interface Candidate {
  id: string;
  name: string;
  skills: string[];
  experience: string;
  education?: string;
}

export function CandidateScreening() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [screeningQuestions, setScreeningQuestions] = useState<string[]>([]);
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [questionsError, setQuestionsError] = useState<string | null>(null);

  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllCandidates();
      setCandidates(data.candidates || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load candidates');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateQuestions = async () => {
    if (!selectedCandidate || !jobDescription.trim() || jobDescription.length < 50) {
      setQuestionsError('Please select a candidate and enter a job description (minimum 50 characters)');
      return;
    }

    setGeneratingQuestions(true);
    setQuestionsError(null);
    try {
      const response: ScreeningQuestionsResponse = await getScreeningQuestions(
        selectedCandidate.id,
        jobDescription
      );
      setScreeningQuestions(response.questions);
    } catch (err) {
      setQuestionsError(err instanceof Error ? err.message : 'Failed to generate screening questions');
    } finally {
      setGeneratingQuestions(false);
    }
  };

  const filteredCandidates = candidates.filter(candidate =>
    candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    candidate.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const copyAllQuestions = () => {
    const allQuestions = screeningQuestions
      .map((q, i) => `${i + 1}. ${q}`)
      .join('\n\n');
    navigator.clipboard.writeText(allQuestions);
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Candidate Screening</h1>
        <p className="text-muted-foreground mt-2">
          Select a candidate and provide a job description to generate tailored screening questions
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Candidate Selection */}
        <div className="space-y-6">
          {/* Candidate Selection Card */}
          <div className="bg-card rounded-lg border border-border p-6">
            <h2 className="text-xl font-semibold text-foreground mb-4">Step 1: Select Candidate</h2>
            
            {/* Search */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <input
                type="text"
                placeholder="Search candidates by name or skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Candidates List */}
            {loading && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              </div>
            )}

            {error && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                <p className="text-destructive text-sm">{error}</p>
              </div>
            )}

            {!loading && !error && (
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {filteredCandidates.map((candidate) => (
                  <div
                    key={candidate.id}
                    onClick={() => setSelectedCandidate(candidate)}
                    className={`p-4 rounded-lg border cursor-pointer transition-all ${
                      selectedCandidate?.id === candidate.id
                        ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-500'
                        : 'hover:bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="font-semibold text-gray-900">{candidate.name}</div>
                    <div className="text-sm text-gray-600 mt-1">{candidate.experience}</div>
                    {candidate.education && (
                      <div className="text-xs text-gray-500 mt-1">{candidate.education}</div>
                    )}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {candidate.skills.slice(0, 4).map((skill) => (
                        <Badge key={skill} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {candidate.skills.length > 4 && (
                        <Badge variant="outline" className="text-xs">
                          +{candidate.skills.length - 4}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}

                {filteredCandidates.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <p>No candidates found</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Job Description Input */}
          <div className="bg-card rounded-lg border border-border p-6">
            <h2 className="text-xl font-semibold text-foreground mb-4">Step 2: Enter Job Description</h2>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Enter the job description here (minimum 50 characters)..."
              className="w-full h-48 p-4 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
            <div className="flex items-center justify-between mt-2">
              <p className="text-sm text-muted-foreground">
                {jobDescription.length} / 50 characters minimum
              </p>
              {jobDescription.length >= 50 && (
                <span className="text-sm text-green-500 font-medium">✓ Ready</span>
              )}
            </div>
          </div>

          {/* Generate Button */}
          <Button
            onClick={handleGenerateQuestions}
            disabled={!selectedCandidate || jobDescription.length < 50 || generatingQuestions}
            className="w-full py-6 text-lg"
            size="lg"
          >
            {generatingQuestions ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Generating Questions...
              </>
            ) : (
              <>
                <ClipboardList className="w-5 h-5 mr-2" />
                Generate Screening Questions
              </>
            )}
          </Button>
        </div>

        {/* Right Column: Screening Questions */}
        <div className="space-y-6">
          <div className="bg-card rounded-lg border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Screening Questions</h2>
              {screeningQuestions.length > 0 && (
                <Button
                  onClick={copyAllQuestions}
                  variant="outline"
                  size="sm"
                >
                  Copy All
                </Button>
              )}
            </div>

            {questionsError && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 mb-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                  <p className="text-destructive text-sm">{questionsError}</p>
                </div>
              </div>
            )}

            {screeningQuestions.length === 0 && !generatingQuestions && !questionsError && (
              <div className="text-center py-12">
                <ClipboardList className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Select a candidate and job description to generate questions</p>
              </div>
            )}

            {generatingQuestions && (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                <p className="text-gray-600">Generating tailored screening questions...</p>
              </div>
            )}

            {screeningQuestions.length > 0 && !generatingQuestions && (
              <div className="space-y-4">
                {selectedCandidate && (
                  <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 mb-4">
                    <p className="text-sm text-primary">
                      <span className="font-semibold">Screening questions for:</span> {selectedCandidate.name}
                    </p>
                  </div>
                )}

                {screeningQuestions.map((question, index) => (
                  <div
                    key={index}
                    className="bg-accent border border-border rounded-lg p-4"
                  >
                    <div className="flex items-start gap-4">
                      <span className="flex-shrink-0 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-semibold text-sm">
                        {index + 1}
                      </span>
                      <p className="flex-1 text-foreground leading-relaxed pt-1">{question}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

