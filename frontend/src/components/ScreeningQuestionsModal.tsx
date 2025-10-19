import { useEffect, useState } from 'react';
import { X, Loader2, ClipboardCopy, Check } from 'lucide-react';
import { getScreeningQuestions, type ScreeningQuestionsResponse } from '../services/api';

interface ScreeningQuestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidateId: string;
  candidateName: string;
  jobText: string;
}

export function ScreeningQuestionsModal({
  isOpen,
  onClose,
  candidateId,
  candidateName,
  jobText,
}: ScreeningQuestionsModalProps) {
  const [questions, setQuestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (isOpen && candidateId && jobText) {
      fetchScreeningQuestions();
    }
  }, [isOpen, candidateId, jobText]);

  const fetchScreeningQuestions = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response: ScreeningQuestionsResponse = await getScreeningQuestions(
        candidateId,
        jobText
      );
      setQuestions(response.questions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load screening questions');
    } finally {
      setIsLoading(false);
    }
  };

  const copyQuestion = (question: string, index: number) => {
    navigator.clipboard.writeText(question);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const copyAllQuestions = () => {
    const allQuestions = questions
      .map((q, i) => `${i + 1}. ${q}`)
      .join('\n\n');
    navigator.clipboard.writeText(allQuestions);
    setCopiedIndex(-1);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-card rounded-lg shadow-2xl flex flex-col border-2 border-border">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Screening Questions</h2>
            <p className="text-sm text-muted-foreground mt-1">
              For candidate: <span className="font-semibold">{candidateName}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-accent rounded-lg transition-colors"
            aria-label="Close"
          >
            <X className="w-6 h-6 text-muted-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
              <p className="text-muted-foreground">Generating tailored screening questions...</p>
            </div>
          )}

          {error && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
              <p className="text-destructive">{error}</p>
              <button
                onClick={fetchScreeningQuestions}
                className="mt-3 px-4 py-2 bg-destructive text-white rounded-lg hover:bg-destructive/90 transition-colors"
              >
                Try Again
              </button>
            </div>
          )}

          {!isLoading && !error && questions.length > 0 && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-4">
                <p className="text-sm text-muted-foreground">
                  {questions.length} questions generated to assess candidate suitability
                </p>
                <button
                  onClick={copyAllQuestions}
                  className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent/80 rounded-lg transition-colors text-sm font-medium text-foreground"
                >
                  {copiedIndex === -1 ? (
                    <>
                      <Check className="w-4 h-4 text-green-500" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <ClipboardCopy className="w-4 h-4" />
                      <span>Copy All</span>
                    </>
                  )}
                </button>
              </div>

              {questions.map((question, index) => (
                <div
                  key={index}
                  className="bg-accent border border-border rounded-lg p-4 hover:bg-accent/80 transition-colors group"
                >
                  <div className="flex items-start gap-4">
                    <span className="flex-shrink-0 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-semibold text-sm">
                      {index + 1}
                    </span>
                    <p className="flex-1 text-foreground leading-relaxed pt-1">{question}</p>
                    <button
                      onClick={() => copyQuestion(question, index)}
                      className="flex-shrink-0 p-2 opacity-0 group-hover:opacity-100 hover:bg-background rounded transition-all"
                      title="Copy question"
                    >
                      {copiedIndex === index ? (
                        <Check className="w-4 h-4 text-green-500" />
                      ) : (
                        <ClipboardCopy className="w-4 h-4 text-muted-foreground" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-border p-6 bg-accent">
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-border text-foreground rounded-lg hover:bg-background transition-colors font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

