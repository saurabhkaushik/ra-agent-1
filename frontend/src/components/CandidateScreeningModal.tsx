import React, { useState, useEffect } from 'react';
import { X, Loader2, Mic, MicOff, CheckCircle, AlertCircle, Play } from 'lucide-react';
import { getScreeningQuestions, evaluateAssessment, type ScreeningQuestionsResponse, type AssessmentEvaluationResponse } from '../services/api';
import { Button } from './ui/button';
import { AssessmentReportModal } from './AssessmentReportModal';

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

interface CandidateScreeningModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: Candidate | null;
  jobDescription: string;
}

export const CandidateScreeningModal: React.FC<CandidateScreeningModalProps> = ({
  isOpen,
  onClose,
  candidate,
  jobDescription
}) => {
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

  useEffect(() => {
    if (isOpen) {
      initSpeechRecognition();
    }
  }, [isOpen]);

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

  const handleStartAssessment = async () => {
    if (!candidate || !jobDescription.trim() || jobDescription.length < 50) {
      setQuestionsError('Please provide a job description (minimum 50 characters)');
      return;
    }

    setLoadingQuestions(true);
    setQuestionsError(null);
    try {
      const response: ScreeningQuestionsResponse = await getScreeningQuestions(
        candidate.id,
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

    if (!candidate) return;

    setSubmitting(true);
    
    try {
      const evaluation = await evaluateAssessment({
        candidate_id: candidate.id,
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
    setAssessmentReport(null);
  };

  const handleClose = () => {
    setAssessmentStarted(false);
    setQuestions([]);
    setAnswers([]);
    setAssessmentReport(null);
    setQuestionsError(null);
    onClose();
  };

  if (!isOpen) return null;

  // If assessment is started, show assessment interface
  if (assessmentStarted) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-background rounded-lg border border-border w-full max-w-6xl max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="p-6 border-b border-border">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Candidate Screening</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Candidate: <span className="font-semibold">{candidate?.name}</span>
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-sm text-muted-foreground">Progress</div>
                  <div className="text-2xl font-bold text-primary">
                    {answers.filter(a => a.answer.trim()).length}/10
                  </div>
                </div>
                <Button
                  onClick={handleClose}
                  variant="outline"
                  size="sm"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Questions */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
            <div className="space-y-6">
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
          </div>

          {/* Submit Section */}
          <div className="p-6 border-t border-border">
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
            handleClose();
          }}
        />
      </div>
    );
  }

  // Setup page
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-background rounded-lg border border-border w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Candidate Screening</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Candidate: <span className="font-semibold">{candidate?.name}</span>
              </p>
            </div>
            <Button
              onClick={handleClose}
              variant="outline"
              size="sm"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column: Job Description */}
            <div className="space-y-6">
              <div className="bg-card rounded-lg border border-border p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Job Description</h3>
                <div className="bg-muted rounded-lg p-4 max-h-48 overflow-y-auto">
                  <p className="text-sm text-foreground whitespace-pre-wrap">{jobDescription}</p>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-sm text-muted-foreground">
                    {jobDescription.length} / 50 characters minimum
                  </p>
                  {jobDescription.length >= 50 && (
                    <span className="text-sm text-green-500 font-medium">✓ Ready</span>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Instructions */}
            <div className="space-y-6">
              <div className="bg-primary/10 border border-primary/20 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4 text-foreground">
                  <Play className="w-5 h-5 inline mr-2" />
                  How Screening Works
                </h3>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <div className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-semibold">
                      1
                    </span>
                    <p>Click "Start Screening" to begin</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-semibold">
                      2
                    </span>
                    <p>Answer 10 tailored screening questions</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-semibold">
                      3
                    </span>
                    <p>Type answers or use voice recording</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-semibold">
                      4
                    </span>
                    <p>Submit completed screening for review</p>
                  </div>
                </div>
              </div>

              <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-6">
                <h3 className="font-semibold mb-3 text-foreground">
                  <Mic className="w-5 h-5 inline mr-2" />
                  Voice Recording Feature
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Each question has a "Record Answer" button that lets you speak your response.
                </p>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="text-green-500">•</span>
                    <span>Click "Record" and start speaking</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500">•</span>
                    <span>Speech is automatically converted to text</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500">•</span>
                    <span>Click "Stop Recording" when done</span>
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

          {/* Start Assessment Button */}
          <div className="mt-8">
            <Button
              onClick={handleStartAssessment}
              disabled={!candidate || jobDescription.length < 50 || loadingQuestions}
              className="w-full py-6 text-lg"
              size="lg"
            >
              {loadingQuestions ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Loading Screening Questions...
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 mr-2" />
                  Start Screening
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
