import { Link } from 'react-router-dom';
import { Briefcase, Upload, Users, TrendingUp } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useEffect, useState } from 'react';
import { getDashboardStats, type DashboardStats } from '../services/api';

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    total_candidates: 0,
    jobs_matched: 0,
    avg_match_score: 0,
    success_rate: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await getDashboardStats();
      setStats(data);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Welcome to the Recruitment Agent 
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Candidates</p>
              <p className="text-2xl font-bold mt-1">
                {loading ? '...' : stats.total_candidates}
              </p>
            </div>
            <Users className="h-8 w-8 text-primary" />
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Jobs Matched</p>
              <p className="text-2xl font-bold mt-1">
                {loading ? '...' : stats.jobs_matched}
              </p>
            </div>
            <Briefcase className="h-8 w-8 text-primary" />
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Avg Match Score</p>
              <p className="text-2xl font-bold mt-1">
                {loading ? '...' : stats.avg_match_score > 0 ? `${stats.avg_match_score.toFixed(1)}%` : '-'}
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-primary" />
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Success Rate</p>
              <p className="text-2xl font-bold mt-1">
                {loading ? '...' : stats.success_rate > 0 ? `${stats.success_rate.toFixed(1)}%` : '-'}
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-primary" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-card border border-border rounded-lg p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link to="/matching">
            <Button className="w-full h-24 flex flex-col items-center justify-center gap-2">
              <Briefcase className="h-6 w-6" />
              <span>Find Matching Candidates</span>
            </Button>
          </Link>
          <Link to="/upload">
            <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2">
              <Upload className="h-6 w-6" />
              <span>Upload New Candidate</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="font-semibold mb-2">Semantic Matching</h3>
          <p className="text-sm text-muted-foreground">
            AI-powered matching that understands meaning beyond keywords using Google Gemini embeddings.
          </p>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="font-semibold mb-2">Intelligent Ranking</h3>
          <p className="text-sm text-muted-foreground">
            Multi-factor scoring combining semantic similarity, keyword overlap, and experience matching.
          </p>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="font-semibold mb-2">AI Explanations</h3>
          <p className="text-sm text-muted-foreground">
            Natural language explanations for why each candidate matches your job requirements.
          </p>
        </div>
      </div>
    </div>
  );
}

