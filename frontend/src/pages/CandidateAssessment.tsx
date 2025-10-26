import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, Loader2, Mic, MicOff, Play, CheckCircle, AlertCircle, Upload, FileText } from 'lucide-react';
import { getAllCandidates, getScreeningQuestions, evaluateAssessment, type ScreeningQuestionsResponse, type AssessmentEvaluationResponse } from '../services/api';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { AssessmentReportModal } from '../components/AssessmentReportModal';

interface Candidate {
  id: string;
  name: string;
  skills: string[];
  experience: string;
  education?: string;
}

interface AssessmentAnswer {
  question: string;
  answer: string;
}

export function CandidateAssessment() {
  const location = useLocation();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [assessmentStarted, setAssessmentStarted] = useState(false);
  const [questions, setQuestions] = useState<string[]>([]);
  const [answers, setAnswers] = useState<AssessmentAnswer[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [questionsError, setQuestionsError] = useState<string | null>(null);
  
  const [recordingIndex, setRecordingIndex] = useState<number | null>(null);
  const [recognition, setRecognition] = useState<any>(null);
  
  const [submitting, setSubmitting] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [assessmentReport, setAssessmentReport] = useState<AssessmentEvaluationResponse | null>(null);

  // Step 3: Interview Type Selection
  const [interviewType, setInterviewType] = useState<'transcript' | 'live' | null>(null);
  const [transcriptText, setTranscriptText] = useState('');
  const [transcriptFile, setTranscriptFile] = useState<File | null>(null);
  const [processingTranscript, setProcessingTranscript] = useState(false);

  useEffect(() => {
    fetchCandidates();
    initSpeechRecognition();
    
    // Check if we have navigation state data from Job Matching page
    if (location.state) {
      const { selectedCandidate: navCandidate, jobDescription: navJobDescription } = location.state as {
        selectedCandidate?: Candidate;
        jobDescription?: string;
      };
      
      if (navCandidate) {
        setSelectedCandidate(navCandidate);
      }
      
      if (navJobDescription) {
        setJobDescription(navJobDescription);
      }
    }
  }, [location.state]);

  const initSpeechRecognition = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'en-US';
      
      setRecognition(recognitionInstance);
    }
  };

  const fetchCandidates = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllCandidates();
      setCandidates(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load candidates');
    } finally {
      setLoading(false);
    }
  };

  const handleStartAssessment = async () => {
    if (!selectedCandidate || !jobDescription.trim() || jobDescription.length < 50) {
      setQuestionsError('Please select a candidate and enter a job description (minimum 50 characters)');
      return;
    }

    setLoadingQuestions(true);
    setQuestionsError(null);
    try {
      const response: ScreeningQuestionsResponse = await getScreeningQuestions(
        selectedCandidate.id,
        jobDescription
      );
      setQuestions(response.questions);
      setAnswers(response.questions.map(q => ({ question: q, answer: '' })));
      setAssessmentStarted(true);
    } catch (err) {
      setQuestionsError(err instanceof Error ? err.message : 'Failed to load assessment questions');
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleAnswerChange = (index: number, value: string) => {
    const newAnswers = [...answers];
    newAnswers[index].answer = value;
    setAnswers(newAnswers);
  };

  const startRecording = (index: number) => {
    if (!recognition) {
      alert('Speech recognition is not supported in your browser. Please use Chrome or Edge.');
      return;
    }

    setRecordingIndex(index);
    
    let finalTranscript = answers[index].answer;
    
    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += (finalTranscript ? ' ' : '') + transcript;
        } else {
          interimTranscript += transcript;
        }
      }
      
      // Update the answer with final transcript
      handleAnswerChange(index, finalTranscript);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setRecordingIndex(null);
      if (event.error === 'no-speech') {
        alert('No speech detected. Please try again.');
      } else if (event.error === 'not-allowed') {
        alert('Microphone access denied. Please enable microphone permissions.');
      }
    };

    recognition.onend = () => {
      // Auto-restart if still recording
      if (recordingIndex === index) {
        try {
          recognition.start();
        } catch (e) {
          // Already started
        }
      }
    };

    try {
      recognition.start();
    } catch (e) {
      console.error('Error starting recognition:', e);
    }
  };

  const stopRecording = () => {
    if (recognition && recordingIndex !== null) {
      recognition.stop();
      setRecordingIndex(null);
    }
  };

  const handleSubmitAssessment = async () => {
    const unanswered = answers.filter(a => !a.answer.trim()).length;
    if (unanswered > 0) {
      const confirm = window.confirm(
        `You have ${unanswered} unanswered question(s). Do you want to submit anyway?`
      );
      if (!confirm) return;
    }

    if (!selectedCandidate) return;

    setSubmitting(true);
    
    try {
      const evaluation = await evaluateAssessment({
        candidate_id: selectedCandidate.id,
        job_text: jobDescription,
        answers: answers
      });
      
      // Set the report data first
      setAssessmentReport(evaluation);
      
      // Open modal after a brief delay to ensure state is updated
      setTimeout(() => {
        setReportModalOpen(true);
      }, 100);
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to evaluate assessment';
      console.error('Error evaluating assessment:', err);
      alert(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseReport = () => {
    setReportModalOpen(false);
    // Reset to start after closing report
    setAssessmentStarted(false);
    setQuestions([]);
    setAnswers([]);
    setSelectedCandidate(null);
    setJobDescription('');
    setAssessmentReport(null);
    setInterviewType(null);
    setTranscriptText('');
    setTranscriptFile(null);
  };

  // Transcript processing functions
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setTranscriptFile(file);
      // Read file content
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setTranscriptText(content);
      };
      reader.readAsText(file);
    }
  };

  const handleProcessTranscript = async () => {
    if (!selectedCandidate || !transcriptText.trim()) return;

    setProcessingTranscript(true);
    try {
      // Create a mock assessment with the transcript as answers
      const mockAnswers = [
        { question: "Interview Transcript", answer: transcriptText }
      ];

      const evaluation = await evaluateAssessment({
        candidate_id: selectedCandidate.id,
        job_text: jobDescription,
        answers: mockAnswers
      });

      setAssessmentReport(evaluation);
      setTimeout(() => {
        setReportModalOpen(true);
      }, 100);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to process transcript';
      console.error('Error processing transcript:', err);
      alert(errorMessage);
    } finally {
      setProcessingTranscript(false);
    }
  };

  const filteredCandidates = candidates.filter(candidate =>
    candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    candidate.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // If assessment is started, show assessment page
  if (assessmentStarted) {
    return (
      <div className="min-h-screen bg-background p-8">
        {/* Header */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="bg-card rounded-lg border border-border p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Candidate Screening</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Candidate: <span className="font-semibold">{selectedCandidate?.name}</span>
                </p>
              </div>
              <div className="text-right">
                <div className="text-sm text-muted-foreground">Progress</div>
                <div className="text-2xl font-bold text-primary">
                  {answers.filter(a => a.answer.trim()).length}/10
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Questions */}
        <div className="max-w-4xl mx-auto space-y-6">
          {questions.map((question, index) => (
            <div key={index} className="bg-card rounded-lg border border-border p-6">
              {/* Question */}
              <div className="flex items-start gap-4 mb-4">
                <span className="flex-shrink-0 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-semibold text-sm">
                  {index + 1}
                </span>
                <div className="flex-1">
                  <p className="text-foreground font-medium leading-relaxed">{question}</p>
                </div>
                {answers[index].answer.trim() && (
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                )}
              </div>

              {/* Answer Textarea */}
              <div className="ml-12">
                <textarea
                  value={answers[index].answer}
                  onChange={(e) => handleAnswerChange(index, e.target.value)}
                  placeholder="Type your answer here or use the Record button to speak..."
                  className="w-full h-32 p-4 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                  disabled={recordingIndex === index}
                />
                
                {/* Recording Controls */}
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-2">
                    {recordingIndex === index ? (
                      <>
                        <Button
                          onClick={stopRecording}
                          variant="destructive"
                          size="sm"
                          className="gap-2"
                        >
                          <MicOff className="w-4 h-4" />
                          Stop Recording
                        </Button>
                        <span className="flex items-center gap-2 text-sm text-red-600 animate-pulse">
                          <div className="w-2 h-2 bg-red-600 rounded-full"></div>
                          Recording...
                        </span>
                      </>
                    ) : (
                      <Button
                        onClick={() => startRecording(index)}
                        variant="outline"
                        size="sm"
                        className="gap-2"
                      >
                        <Mic className="w-4 h-4" />
                        Record Answer
                      </Button>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {answers[index].answer.length} characters
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Submit Section */}
        <div className="max-w-4xl mx-auto mt-8">
          <div className="bg-card rounded-lg border border-border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Answered {answers.filter(a => a.answer.trim()).length} of 10 questions
                </p>
                {answers.filter(a => !a.answer.trim()).length > 0 && (
                  <p className="text-xs text-orange-600 mt-1">
                    <AlertCircle className="w-3 h-3 inline mr-1" />
                    {answers.filter(a => !a.answer.trim()).length} question(s) still unanswered
                  </p>
                )}
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={() => {
                    const confirm = window.confirm('Are you sure you want to cancel? All answers will be lost.');
                    if (confirm) {
                      setAssessmentStarted(false);
                      setQuestions([]);
                      setAnswers([]);
                    }
                  }}
                  variant="outline"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitAssessment}
                  className="gap-2"
                  size="lg"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Evaluating...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      Submit Assessment
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Assessment Report Modal */}
        <AssessmentReportModal
          isOpen={reportModalOpen}
          onClose={handleCloseReport}
          report={assessmentReport}
          jobDescription={jobDescription}
          onSave={() => {
            console.log('Assessment report saved successfully');
            // Optionally show a success message or refresh data
          }}
        />
      </div>
    );
  }

  // Setup page
  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Candidate Assessment</h1>
        <p className="text-muted-foreground mt-2">
          Select a candidate and provide a job description to start the assessment
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Candidate Selection & Job Description */}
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
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {filteredCandidates.map((candidate) => (
                  <div
                    key={candidate.id}
                    onClick={() => setSelectedCandidate(candidate)}
                    className={`p-4 rounded-lg border cursor-pointer transition-all ${
                      selectedCandidate?.id === candidate.id
                        ? 'bg-primary/15 border-primary ring-2 ring-primary hover:bg-primary/20'
                        : 'hover:bg-muted border-border hover:border-primary/50'
                    }`}
                  >
                    <div className="font-semibold text-foreground">{candidate.name}</div>
                    <div className="text-sm text-muted-foreground mt-1">{candidate.experience}</div>
                    {candidate.education && (
                      <div className="text-xs text-muted-foreground mt-1">{candidate.education}</div>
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
                  <div className="text-center py-8 text-muted-foreground">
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

          {/* Step 3: Interview Type Selection */}
          <div className="bg-card rounded-lg border border-border p-6">
            <h2 className="text-xl font-semibold text-foreground mb-4">Step 3: Choose Assessment Method</h2>
            
            {/* Radio Button Options */}
            <div className="space-y-4 mb-6">
              <div className="flex items-center space-x-3">
                <input
                  type="radio"
                  id="transcript"
                  name="interviewType"
                  value="transcript"
                  checked={interviewType === 'transcript'}
                  onChange={(e) => setInterviewType(e.target.value as 'transcript')}
                  className="w-4 h-4 text-primary border-border focus:ring-primary"
                />
                <label htmlFor="transcript" className="flex items-center gap-2 text-foreground cursor-pointer">
                  <FileText className="w-5 h-5" />
                  Upload Interview Transcript
                </label>
              </div>
              
              <div className="flex items-center space-x-3">
                <input
                  type="radio"
                  id="live"
                  name="interviewType"
                  value="live"
                  checked={interviewType === 'live'}
                  onChange={(e) => setInterviewType(e.target.value as 'live')}
                  className="w-4 h-4 text-primary border-border focus:ring-primary"
                />
                <label htmlFor="live" className="flex items-center gap-2 text-foreground cursor-pointer">
                  <Mic className="w-5 h-5" />
                  Conduct Live Interview Screening
                </label>
              </div>
            </div>

            {/* Transcript Upload Section */}
            {interviewType === 'transcript' && (
              <div className="space-y-4">
                <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                  <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground mb-2">
                    Upload a text file containing the interview transcript
                  </p>
                  <input
                    type="file"
                    accept=".txt,.md"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="transcript-file"
                  />
                  <label
                    htmlFor="transcript-file"
                    className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-lg cursor-pointer hover:bg-primary/90 transition-colors"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Choose File
                  </label>
                  {transcriptFile && (
                    <p className="text-sm text-green-600 mt-2">
                      ✓ {transcriptFile.name} uploaded
                    </p>
                  )}
                </div>

                {/* Manual Text Input */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Or paste transcript text directly:
                  </label>
                  <textarea
                    value={transcriptText}
                    onChange={(e) => setTranscriptText(e.target.value)}
                    placeholder="Paste the interview transcript here..."
                    className="w-full h-32 p-4 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                  />
                </div>

                {/* Process Transcript Button */}
                {transcriptText.trim() && (
                  <Button
                    onClick={handleProcessTranscript}
                    disabled={processingTranscript || !selectedCandidate || jobDescription.length < 50}
                    className="w-full"
                  >
                    {processingTranscript ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing Transcript...
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4 mr-2" />
                        Analyze Transcript & Generate Report
                      </>
                    )}
                  </Button>
                )}
              </div>
            )}

            {/* Live Interview Info */}
            {interviewType === 'live' && (
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                <p className="text-sm text-blue-600">
                  <Mic className="w-4 h-4 inline mr-2" />
                  Live interview screening will begin after clicking "Start Assessment" below.
                  You'll answer questions using voice recording or text input.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Instructions */}
        <div className="space-y-6">
          <div className="bg-primary/10 border border-primary/20 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-foreground">
              <Play className="w-5 h-5 inline mr-2" />
              How Assessment Works
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-semibold">
                  1
                </span>
                <p>Select a candidate from the list on the left</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-semibold">
                  2
                </span>
                <p>Enter the job description for the position</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-semibold">
                  3
                </span>
                <p>Choose assessment method: Upload transcript or Live interview</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-semibold">
                  4
                </span>
                <p>For transcript: Upload file or paste text, then analyze</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-semibold">
                  5
                </span>
                <p>For live interview: Click "Start Assessment" to begin</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-semibold">
                  6
                </span>
                <p>Answer questions using voice recording or text input</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-semibold">
                  7
                </span>
                <p>Submit completed assessment for review</p>
              </div>
            </div>
          </div>

          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-6">
            <h3 className="font-semibold mb-3 text-foreground">
              <Mic className="w-5 h-5 inline mr-2" />
              Voice Recording Feature
            </h3>
            <p className="text-sm text-muted-foreground mb-3">
              Each question has a "Record Answer" button that lets you speak your response instead of typing.
            </p>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-green-500">•</span>
                <span>Click "Record" and start speaking</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500">•</span>
                <span>Your speech is automatically converted to text</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500">•</span>
                <span>Click "Stop Recording" when done</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500">•</span>
                <span>Edit the text if needed before submitting</span>
              </li>
            </ul>
          </div>

          {questionsError && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                <p className="text-destructive text-sm">{questionsError}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Start Assessment Button - Only for Live Interviews */}
      {interviewType === 'live' && (
        <div className="mt-8">
          <Button
            onClick={handleStartAssessment}
            disabled={!selectedCandidate || jobDescription.length < 50 || loadingQuestions}
            className="w-full py-6 text-lg"
            size="lg"
          >
            {loadingQuestions ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Loading Assessment Questions...
              </>
            ) : (
              <>
                <Play className="w-5 h-5 mr-2" />
                Start Live Assessment
              </>
            )}
          </Button>
        </div>
      )}

      {/* Assessment Report Modal */}
      <AssessmentReportModal
        isOpen={reportModalOpen}
        onClose={handleCloseReport}
        report={assessmentReport}
        jobDescription={jobDescription}
        onSave={() => {
          console.log('Assessment report saved successfully');
          // Optionally show a success message or refresh data
        }}
      />
    </div>
  );
}

