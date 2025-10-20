import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { CheckCircle, AlertCircle, TrendingUp, TrendingDown, Award, FileText, Download, Save } from 'lucide-react';
import { createAssessmentReport, type AssessmentReportCreate } from '../services/api';
import type { AssessmentEvaluationResponse } from '../services/api';
import { useState } from 'react';

type AssessmentReportData = AssessmentEvaluationResponse;

interface AssessmentReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: AssessmentReportData | null;
  jobDescription?: string;
  onSave?: () => void;
}

export function AssessmentReportModal({ isOpen, onClose, report, jobDescription = '', onSave }: AssessmentReportModalProps) {
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  if (!report) {
    return null;
  }

  const getScoreColor = (score: number): string => {
    if (score >= 8) return 'text-green-500';
    if (score >= 6) return 'text-blue-500';
    if (score >= 4) return 'text-orange-500';
    return 'text-red-500';
  };

  const getScoreBgColor = (score: number): string => {
    if (score >= 8) return 'bg-green-500/10 border-green-500/20';
    if (score >= 6) return 'bg-blue-500/10 border-blue-500/20';
    if (score >= 4) return 'bg-orange-500/10 border-orange-500/20';
    return 'bg-red-500/10 border-red-500/20';
  };

  const getRecommendationBadge = (recommendation: string) => {
    const badges = {
      'Strongly Recommend': { variant: 'default' as const, color: 'bg-green-600' },
      'Recommend': { variant: 'default' as const, color: 'bg-blue-600' },
      'Recommend with Reservations': { variant: 'secondary' as const, color: 'bg-orange-600' },
      'Do Not Recommend': { variant: 'destructive' as const, color: 'bg-red-600' },
    };
    return badges[recommendation as keyof typeof badges] || badges['Recommend with Reservations'];
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSave = async () => {
    if (!report) return;

    setSaving(true);
    setSaveError(null);

    try {
      const reportData: AssessmentReportCreate = {
        candidate_name: report.candidate_name,
        candidate_id: report.candidate_id,
        job_title: report.job_title,
        job_description: jobDescription,
        average_score: report.average_score.toString(),
        total_score: report.total_score.toString(),
        hiring_recommendation: report.hiring_recommendation,
        question_scores: report.question_scores.map(qs => ({
          question: qs.question,
          answer: '', // The answer is not available in the evaluation response
          score: qs.score,
          feedback: qs.feedback
        })),
        overall_assessment: report.overall_assessment,
        strengths: report.strengths,
        areas_for_improvement: report.areas_for_improvement,
        recommendations: report.recommendations
      };

      await createAssessmentReport(reportData);
      setSaved(true);
      onSave?.(); // Call the optional callback
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save assessment report');
    } finally {
      setSaving(false);
    }
  };

  const averagePercentage = (report.average_score / 10) * 100;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Award className="w-6 h-6 text-primary" />
            Candidate Assessment Report
          </DialogTitle>
          <DialogDescription>
            Comprehensive evaluation of {report.candidate_name}'s assessment
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Summary Card */}
          <div className="bg-primary/10 border border-primary/20 rounded-lg p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Candidate Info */}
              <div>
                <p className="text-sm text-muted-foreground mb-1">Candidate</p>
                <p className="text-lg font-bold text-foreground">{report.candidate_name}</p>
                <p className="text-sm text-muted-foreground mt-1">Position: {report.job_title}</p>
              </div>

              {/* Average Score */}
              <div>
                <p className="text-sm text-muted-foreground mb-2">Average Score</p>
                <div className="flex items-baseline gap-2">
                  <span className={`text-4xl font-bold ${getScoreColor(report.average_score)}`}>
                    {report.average_score.toFixed(1)}
                  </span>
                  <span className="text-xl text-muted-foreground">/10</span>
                </div>
                <Progress value={averagePercentage} className="mt-2 h-2" />
              </div>

              {/* Hiring Recommendation */}
              <div>
                <p className="text-sm text-muted-foreground mb-2">Recommendation</p>
                <Badge
                  className={`${getRecommendationBadge(report.hiring_recommendation).color} text-white px-4 py-2 text-sm`}
                >
                  {report.hiring_recommendation}
                </Badge>
                <p className="text-xs text-muted-foreground mt-2">
                  Total Score: {report.total_score}/100
                </p>
              </div>
            </div>
          </div>

          {/* Overall Assessment */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Overall Assessment
            </h3>
            <p className="text-foreground leading-relaxed">{report.overall_assessment}</p>
          </div>

          {/* Strengths and Areas for Improvement */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Strengths */}
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-green-500">
                <TrendingUp className="w-5 h-5" />
                Strengths
              </h3>
              <ul className="space-y-2">
                {report.strengths.map((strength, index) => (
                  <li key={index} className="flex items-start gap-2 text-foreground">
                    <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-green-500" />
                    <span className="text-sm">{strength}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Areas for Improvement */}
            <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-orange-500">
                <TrendingDown className="w-5 h-5" />
                Areas for Improvement
              </h3>
              <ul className="space-y-2">
                {report.areas_for_improvement.map((area, index) => (
                  <li key={index} className="flex items-start gap-2 text-foreground">
                    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-orange-500" />
                    <span className="text-sm">{area}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-primary/10 border border-primary/20 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-primary">
              <Award className="w-5 h-5" />
              Recommendations
            </h3>
            <ul className="space-y-2">
              {report.recommendations.map((recommendation, index) => (
                <li key={index} className="flex items-start gap-2 text-foreground">
                  <span className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 mt-0.5">
                    {index + 1}
                  </span>
                  <span className="text-sm">{recommendation}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Question-by-Question Scores */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Question Scores</h3>
            <div className="space-y-4">
              {report.question_scores.map((qScore, index) => (
                <div
                  key={index}
                  className={`border rounded-lg p-4 ${getScoreBgColor(qScore.score)}`}
                >
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex-1">
                      <div className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-7 h-7 bg-accent rounded-full flex items-center justify-center text-sm font-semibold text-foreground">
                          {index + 1}
                        </span>
                        <div className="flex-1">
                          <p className="font-medium text-foreground">{qScore.question}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <div className={`text-2xl font-bold ${getScoreColor(qScore.score)}`}>
                        {qScore.score.toFixed(1)}
                      </div>
                      <div className="text-xs text-muted-foreground">out of 10</div>
                    </div>
                  </div>

                  {/* Question */}
                  <div className="ml-10 mt-3 mb-3">
                    <p className="text-xs font-semibold text-muted-foreground mb-1">Question:</p>
                    <p className="text-sm text-foreground bg-background/60 rounded p-2 italic">
                      {qScore.question}
                    </p>
                  </div>

                  {/* Feedback */}
                  <div className="ml-10">
                    <p className="text-xs font-semibold text-muted-foreground mb-1">Feedback:</p>
                    <p className="text-sm text-foreground">{qScore.feedback}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Questions and Answers Text */}
          {report.questions_and_answers && (
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Questions and Answers</h3>
              <div className="bg-background/60 rounded-lg p-4">
                <pre className="whitespace-pre-wrap text-sm text-foreground font-mono leading-relaxed">
                  {report.questions_and_answers}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div className="text-xs text-muted-foreground">
            Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={handlePrint} className="gap-2">
              <Download className="w-4 h-4" />
              Print Report
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={saving || saved}
              className="gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Report'}
            </Button>
            <Button onClick={onClose}>Close</Button>
          </div>
        </div>

        {/* Save Error */}
        {saveError && (
          <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {saveError}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

