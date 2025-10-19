import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { useMatchStore } from '../store/matchStore';
import { Loader2, FileText, ClipboardList } from 'lucide-react';
import { ScreeningQuestionsModal } from './ScreeningQuestionsModal';

export function MatchResultsTable() {
  const { matches, loading, error, setSelectedCandidate, processingTime, jobText } = useMatchStore();
  const [screeningModalOpen, setScreeningModalOpen] = useState(false);
  const [selectedScreeningCandidate, setSelectedScreeningCandidate] = useState<{ id: string; name: string } | null>(null);

  const handleScreening = (candidateId: string, candidateName: string) => {
    setSelectedScreeningCandidate({ id: candidateId, name: candidateName });
    setScreeningModalOpen(true);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Analyzing candidates...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <div className="text-destructive text-center">
          <p className="font-semibold">Error</p>
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4 text-center">
        <FileText className="h-12 w-12 text-muted-foreground" />
        <div>
          <p className="font-semibold text-lg">No Results Yet</p>
          <p className="text-sm text-muted-foreground">
            Enter a job description to find matching candidates
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Top Matches</h2>
          <p className="text-sm text-muted-foreground">
            Found {matches.length} matching candidates
            {processingTime && ` in ${processingTime.toFixed(2)}s`}
          </p>
        </div>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">Rank</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Skills</TableHead>
              <TableHead>Experience</TableHead>
              <TableHead className="w-48">Relevance Score</TableHead>
              <TableHead className="w-48">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {matches.map((candidate, index) => (
              <TableRow key={candidate.id}>
                <TableCell className="font-medium">#{index + 1}</TableCell>
                <TableCell>
                  <div className="font-medium">{candidate.name}</div>
                  {candidate.education && (
                    <div className="text-xs text-muted-foreground mt-1">
                      {candidate.education}
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {candidate.skills.slice(0, 3).map((skill: string) => (
                      <Badge key={skill} variant="secondary" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                    {candidate.skills.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{candidate.skills.length - 3}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>{candidate.experience}</TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">
                        {((candidate.relevance_score || 0) * 100).toFixed(0)}%
                      </span>
                    </div>
                    <Progress value={(candidate.relevance_score || 0) * 100} />
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedCandidate(candidate)}
                    >
                      Explain
                    </Button>
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => handleScreening(candidate.id, candidate.name)}
                      className="gap-1"
                    >
                      <ClipboardList className="w-4 h-4" />
                      Screen
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Screening Questions Modal */}
      {selectedScreeningCandidate && (
        <ScreeningQuestionsModal
          isOpen={screeningModalOpen}
          onClose={() => {
            setScreeningModalOpen(false);
            setSelectedScreeningCandidate(null);
          }}
          candidateId={selectedScreeningCandidate.id}
          candidateName={selectedScreeningCandidate.name}
          jobText={jobText}
        />
      )}
    </div>
  );
}




