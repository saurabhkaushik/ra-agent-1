import { Link } from 'react-router-dom';
import { 
  Briefcase, 
  Upload, 
  Users, 
  Activity, 
  BarChart3, 
  AlertTriangle,
  GraduationCap,
  Award,
  Code,
  Target
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { useEffect, useState } from 'react';
import { getDashboardStats, type DashboardStats } from '../services/api';

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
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

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="p-8">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Failed to Load Analytics</h2>
          <p className="text-muted-foreground">Unable to fetch dashboard data. Please try again.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Recruitment Analytics Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Track your recruitment process performance and candidate insights
        </p>
      </div>

      {/* Quick Actions */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Briefcase className="h-5 w-5" />
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/matching">
            <Button className="w-full h-20 flex flex-col items-center justify-center gap-2">
              <Briefcase className="h-6 w-6" />
              <span>Find Matches</span>
            </Button>
          </Link>
          <Link to="/upload">
            <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center gap-2">
              <Upload className="h-6 w-6" />
              <span>Upload Candidate</span>
            </Button>
          </Link>
          <Link to="/screening">
            <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center gap-2">
              <Target className="h-6 w-6" />
              <span>Screen Candidates</span>
            </Button>
          </Link>
          <Link to="/chat">
            <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center gap-2">
              <Activity className="h-6 w-6" />
              <span>Chat with Profiles</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Process Analytics */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          Process Analytics
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center p-4 bg-accent rounded-lg">
            <div className="text-3xl font-bold text-primary mb-2">0</div>
            <div className="text-sm text-muted-foreground">Jobs Matched</div>
            <div className="text-xs text-muted-foreground mt-1">Total job-candidate matches</div>
          </div>
          <div className="text-center p-4 bg-accent rounded-lg">
            <div className="text-3xl font-bold text-primary mb-2">0</div>
            <div className="text-sm text-muted-foreground">Screening Done</div>
            <div className="text-xs text-muted-foreground mt-1">Candidates screened</div>
          </div>
          <div className="text-center p-4 bg-accent rounded-lg">
            <div className="text-3xl font-bold text-primary mb-2">0</div>
            <div className="text-sm text-muted-foreground">Assessments Done</div>
            <div className="text-xs text-muted-foreground mt-1">Voice assessments completed</div>
          </div>
          <div className="text-center p-4 bg-accent rounded-lg">
            <div className="text-3xl font-bold text-primary mb-2">0</div>
            <div className="text-sm text-muted-foreground">Successful Selections</div>
            <div className="text-xs text-muted-foreground mt-1">Candidates hired</div>
          </div>
        </div>
      </div>

      {/* Candidates Analytics */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Users className="h-5 w-5" />
          Candidates Analytics
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Total Candidates & Skills */}
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-accent rounded-lg">
              <div>
                <div className="text-2xl font-bold text-primary">{stats.candidate_analytics.total_candidates}</div>
                <div className="text-sm text-muted-foreground">Total Candidates</div>
              </div>
              <Users className="h-8 w-8 text-primary" />
            </div>
            
            <div className="flex items-center justify-between p-4 bg-accent rounded-lg">
              <div>
                <div className="text-2xl font-bold text-primary">{stats.candidate_analytics.avg_skills_per_candidate.toFixed(1)}</div>
                <div className="text-sm text-muted-foreground">Avg Skills per Candidate</div>
              </div>
              <Target className="h-8 w-8 text-primary" />
            </div>
          </div>

          {/* Top Skills */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Code className="h-5 w-5" />
              Top Skills
            </h3>
            <div className="space-y-2">
              {Object.entries(stats.candidate_analytics.top_skills).slice(0, 6).map(([skill, count]) => (
                <div key={skill} className="flex items-center justify-between">
                  <span className="text-sm">{skill}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 bg-accent rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full" 
                        style={{ width: `${(count / Math.max(...Object.values(stats.candidate_analytics.top_skills))) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-muted-foreground w-8">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Experience & Education Distribution */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Award className="h-5 w-5" />
              Experience Levels
            </h3>
            <div className="space-y-3">
              {Object.entries(stats.candidate_analytics.experience_distribution).map(([level, count]) => (
                <div key={level} className="flex items-center justify-between">
                  <span className="text-sm capitalize">{level}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-16 bg-accent rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full" 
                        style={{ width: `${(count / stats.candidate_analytics.total_candidates) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-muted-foreground w-8">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              Education Levels
            </h3>
            <div className="space-y-3">
              {Object.entries(stats.candidate_analytics.education_levels).map(([level, count]) => (
                <div key={level} className="flex items-center justify-between">
                  <span className="text-sm capitalize">{level}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-16 bg-accent rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full" 
                        style={{ width: `${(count / stats.candidate_analytics.total_candidates) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-muted-foreground w-8">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Activities Analytics */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Activities Analytics
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="text-center p-4 bg-accent rounded-lg">
            <div className="text-3xl font-bold text-primary mb-2">{stats.activity_analytics.total_activities}</div>
            <div className="text-sm text-muted-foreground">Total Activities</div>
            <div className="text-xs text-muted-foreground mt-1">All time</div>
          </div>
          <div className="text-center p-4 bg-accent rounded-lg">
            <div className="text-3xl font-bold text-primary mb-2">{stats.activity_analytics.recent_activities_30d}</div>
            <div className="text-sm text-muted-foreground">Last 30 Days</div>
            <div className="text-xs text-muted-foreground mt-1">Recent activity</div>
          </div>
          <div className="text-center p-4 bg-accent rounded-lg">
            <div className="text-3xl font-bold text-primary mb-2">{stats.activity_analytics.recent_activities_7d}</div>
            <div className="text-sm text-muted-foreground">Last 7 Days</div>
            <div className="text-xs text-muted-foreground mt-1">This week</div>
          </div>
        </div>
        
        {Object.keys(stats.activity_analytics.activity_by_type).length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-3">Activity by Type</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(stats.activity_analytics.activity_by_type).map(([action, count]) => (
                <div key={action} className="text-center p-3 bg-accent rounded-lg">
                  <div className="text-lg font-bold">{count}</div>
                  <div className="text-xs text-muted-foreground capitalize">{action.replace('_', ' ')}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Chat Queries Analytics */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Chat Queries Analytics
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-accent rounded-lg">
            <div className="text-3xl font-bold text-primary mb-2">{stats.chat_analytics.total_chat_queries}</div>
            <div className="text-sm text-muted-foreground">Total Chat Queries</div>
            <div className="text-xs text-muted-foreground mt-1">All time queries</div>
          </div>
          <div className="text-center p-4 bg-accent rounded-lg">
            <div className="text-3xl font-bold text-primary mb-2">{stats.chat_analytics.queries_today}</div>
            <div className="text-sm text-muted-foreground">Queries Today</div>
            <div className="text-xs text-muted-foreground mt-1">Today's chat activity</div>
          </div>
          <div className="text-center p-4 bg-accent rounded-lg">
            <div className="text-3xl font-bold text-primary mb-2">{stats.chat_analytics.avg_response_time}s</div>
            <div className="text-sm text-muted-foreground">Avg Response Time</div>
            <div className="text-xs text-muted-foreground mt-1">Seconds per query</div>
          </div>
        </div>
        
        <div className="mt-6">
          <h4 className="text-sm font-medium mb-3">Popular Query Types</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-accent rounded-lg">
              <div className="text-lg font-bold">{stats.chat_analytics.popular_query_types.skill_searches}</div>
              <div className="text-xs text-muted-foreground">Skill Searches</div>
            </div>
            <div className="text-center p-3 bg-accent rounded-lg">
              <div className="text-lg font-bold">{stats.chat_analytics.popular_query_types.experience_searches}</div>
              <div className="text-xs text-muted-foreground">Experience Queries</div>
            </div>
            <div className="text-center p-3 bg-accent rounded-lg">
              <div className="text-lg font-bold">{stats.chat_analytics.popular_query_types.location_searches}</div>
              <div className="text-xs text-muted-foreground">Location Searches</div>
            </div>
            <div className="text-center p-3 bg-accent rounded-lg">
              <div className="text-lg font-bold">{stats.chat_analytics.popular_query_types.general_queries}</div>
              <div className="text-xs text-muted-foreground">General Questions</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

