import { JobInputForm } from '../components/JobInputForm';
import { MatchResultsTable } from '../components/MatchResultsTable';
import { CandidateCard } from '../components/CandidateCard';

export function SemanticMatcher() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold">Semantic Job-Candidate Matching</h1>
          <p className="text-muted-foreground mt-2">
            AI-powered intelligent candidate ranking for recruiters
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Job Input */}
          <div className="space-y-6">
            <JobInputForm />
          </div>

          {/* Right Column: Results */}
          <div className="space-y-6">
            <MatchResultsTable />
          </div>
        </div>
      </main>

      {/* Candidate Explanation Modal */}
      <CandidateCard />
    </div>
  );
}




