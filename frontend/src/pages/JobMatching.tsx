import { JobInputForm } from '../components/JobInputForm';
import { MatchResultsTable } from '../components/MatchResultsTable';
import { CandidateCard } from '../components/CandidateCard';

export function JobMatching() {
  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Job Matching</h1>
        <p className="text-muted-foreground mt-2">
          Find the best candidates for your job description using AI-powered semantic matching
        </p>
      </div>

      {/* Main Content */}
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

      {/* Candidate Explanation Modal */}
      <CandidateCard />
    </div>
  );
}




