import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Badge } from './ui/badge';
import { useMatchStore } from '../store/matchStore';
import { Loader2, Briefcase, GraduationCap, Award } from 'lucide-react';

export function CandidateCard() {
  const { selectedCandidate, explanation, explanationLoading, closeExplanation } = useMatchStore();

  if (!selectedCandidate) return null;

  return (
    <Dialog open={!!selectedCandidate} onOpenChange={(open) => !open && closeExplanation()}>
      <DialogContent onClose={closeExplanation} className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">{selectedCandidate.name}</DialogTitle>
          <DialogDescription>
            Match Score: {((selectedCandidate.relevance_score || 0) * 100).toFixed(0)}%
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Experience */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Briefcase className="h-4 w-4" />
              <span>Experience</span>
            </div>
            <p className="text-sm text-muted-foreground">{selectedCandidate.experience}</p>
          </div>

          {/* Education */}
          {selectedCandidate.education && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <GraduationCap className="h-4 w-4" />
                <span>Education</span>
              </div>
              <p className="text-sm text-muted-foreground">{selectedCandidate.education}</p>
            </div>
          )}

          {/* Skills */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Award className="h-4 w-4" />
              <span>Skills</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedCandidate.skills.map((skill: string) => (
                <Badge key={skill} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>

          {/* Projects */}
          {selectedCandidate.projects && selectedCandidate.projects.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm font-semibold">Key Projects</div>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                {selectedCandidate.projects.map((project: string, index: number) => (
                  <li key={index}>{project}</li>
                ))}
              </ul>
            </div>
          )}

          {/* AI Explanation */}
          <div className="space-y-2 border-t border-border pt-4">
            <div className="text-sm font-semibold">Why This Candidate Matches</div>
            {explanationLoading ? (
              <div className="flex items-center gap-2 py-4">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm text-muted-foreground">Generating explanation...</span>
              </div>
            ) : explanation ? (
              <p className="text-sm text-muted-foreground leading-relaxed">{explanation}</p>
            ) : (
              <p className="text-sm text-muted-foreground italic">No explanation available</p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}




