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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-white rounded-lg shadow-xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Screening Questions</h2>
            <p className="text-sm text-gray-600 mt-1">
              For candidate: <span className="font-semibold">{candidateName}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Close"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
              <p className="text-gray-600">Generating tailored screening questions...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800">{error}</p>
              <button
                onClick={fetchScreeningQuestions}
                className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          )}

          {!isLoading && !error && questions.length > 0 && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-4">
                <p className="text-sm text-gray-600">
                  {questions.length} questions generated to assess candidate suitability
                </p>
                <button
                  onClick={copyAllQuestions}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-sm font-medium"
                >
                  {copiedIndex === -1 ? (
                    <>
                      <Check className="w-4 h-4 text-green-600" />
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
                  className="bg-gray-50 border border-gray-200 rounded-lg p-4 hover:bg-gray-100 transition-colors group"
                >
                  <div className="flex items-start gap-4">
                    <span className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold text-sm">
                      {index + 1}
                    </span>
                    <p className="flex-1 text-gray-800 leading-relaxed pt-1">{question}</p>
                    <button
                      onClick={() => copyQuestion(question, index)}
                      className="flex-shrink-0 p-2 opacity-0 group-hover:opacity-100 hover:bg-gray-200 rounded transition-all"
                      title="Copy question"
                    >
                      {copiedIndex === index ? (
                        <Check className="w-4 h-4 text-green-600" />
                      ) : (
                        <ClipboardCopy className="w-4 h-4 text-gray-600" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 bg-gray-50">
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

