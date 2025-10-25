import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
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
  Target,
  TrendingUp,
  Clock,
  MessageSquare,
  CheckCircle,
  Star,
  Zap,
  ArrowUpRight,
  Eye
} from 'lucide-react';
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
    <div className="min-h-screen bg-background">
      <div className="p-6 space-y-8">
        {/* Enhanced Header */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg"></div>
          <div className="relative bg-card border border-border rounded-lg p-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold text-foreground">
                  Recruitment Analytics Dashboard
                </h1>
                <p className="text-muted-foreground mt-3 text-lg">
                  Track your recruitment process performance and candidate insights
                </p>
                <div className="flex items-center gap-4 mt-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>Last updated: {new Date().toLocaleTimeString()}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-green-500">
                    <CheckCircle className="h-4 w-4" />
                    <span>System Online</span>
                  </div>
                </div>
              </div>
              <div className="hidden lg:block">
                <div className="w-32 h-32 bg-primary rounded-lg flex items-center justify-center">
                  <BarChart3 className="h-16 w-16 text-primary-foreground" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Quick Actions */}
        <div className="bg-card border border-border rounded-lg p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
              <div className="p-2 bg-primary rounded-lg">
                <Zap className="h-6 w-6 text-primary-foreground" />
              </div>
              Quick Actions
            </h2>
            <div className="text-sm text-muted-foreground">
              Streamline your workflow
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Link to="/app/matching" className="group">
              <div className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg p-6 transition-all duration-300 transform hover:scale-105">
                <div className="flex items-center justify-between mb-4">
                  <Briefcase className="h-8 w-8" />
                  <ArrowUpRight className="h-5 w-5 opacity-70 group-hover:opacity-100 transition-opacity" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Find Matches</h3>
                <p className="text-primary-foreground/80 text-sm">Match candidates to jobs</p>
              </div>
            </Link>
            <Link to="/app/upload" className="group">
              <div className="bg-secondary hover:bg-secondary/90 text-secondary-foreground rounded-lg p-6 transition-all duration-300 transform hover:scale-105">
                <div className="flex items-center justify-between mb-4">
                  <Upload className="h-8 w-8" />
                  <ArrowUpRight className="h-5 w-5 opacity-70 group-hover:opacity-100 transition-opacity" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Add Candidate</h3>
                <p className="text-secondary-foreground/80 text-sm">Upload new profiles</p>
              </div>
            </Link>
            <Link to="/app/assessment" className="group">
              <div className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-lg p-6 transition-all duration-300 transform hover:scale-105">
                <div className="flex items-center justify-between mb-4">
                  <Target className="h-8 w-8" />
                  <ArrowUpRight className="h-5 w-5 opacity-70 group-hover:opacity-100 transition-opacity" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Screen Candidates</h3>
                <p className="text-accent-foreground/80 text-sm">Evaluate candidates</p>
              </div>
            </Link>
            <Link to="/app/chat" className="group">
              <div className="bg-muted hover:bg-muted/90 text-muted-foreground rounded-lg p-6 transition-all duration-300 transform hover:scale-105">
                <div className="flex items-center justify-between mb-4">
                  <MessageSquare className="h-8 w-8" />
                  <ArrowUpRight className="h-5 w-5 opacity-70 group-hover:opacity-100 transition-opacity" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Chat with Profiles</h3>
                <p className="text-muted-foreground/80 text-sm">AI-powered conversations</p>
              </div>
            </Link>
          </div>
          
        </div>

        {/* Enhanced Process Analytics */}
        <div className="bg-card border border-border rounded-lg p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
              <div className="p-2 bg-primary rounded-lg">
                <TrendingUp className="h-6 w-6 text-primary-foreground" />
              </div>
              Process Analytics
            </h2>
            <div className="text-sm text-muted-foreground">
              Recruitment pipeline overview
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="group bg-secondary border border-border rounded-lg p-6 hover:bg-accent transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-primary rounded-lg">
                  <Briefcase className="h-6 w-6 text-primary-foreground" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-foreground">0</div>
                  <div className="text-xs text-muted-foreground">+0% this month</div>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Jobs Matched</h3>
              <p className="text-sm text-muted-foreground">Total job-candidate matches</p>
            </div>
            
            <div className="group bg-secondary border border-border rounded-lg p-6 hover:bg-accent transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-primary rounded-lg">
                  <Target className="h-6 w-6 text-primary-foreground" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-foreground">0</div>
                  <div className="text-xs text-muted-foreground">+0% this month</div>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Screening Done</h3>
              <p className="text-sm text-muted-foreground">Candidates screened</p>
            </div>
            
            <div className="group bg-secondary border border-border rounded-lg p-6 hover:bg-accent transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-primary rounded-lg">
                  <Award className="h-6 w-6 text-primary-foreground" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-foreground">0</div>
                  <div className="text-xs text-muted-foreground">+0% this month</div>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Assessments Done</h3>
              <p className="text-sm text-muted-foreground">Voice assessments completed</p>
            </div>
            
            <div className="group bg-secondary border border-border rounded-lg p-6 hover:bg-accent transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-primary rounded-lg">
                  <Star className="h-6 w-6 text-primary-foreground" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-foreground">0</div>
                  <div className="text-xs text-muted-foreground">+0% this month</div>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Successful Selections</h3>
              <p className="text-sm text-muted-foreground">Candidates hired</p>
            </div>
          </div>
        </div>

        {/* Enhanced Candidates Analytics */}
        <div className="bg-card border border-border rounded-lg p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
              <div className="p-2 bg-primary rounded-lg">
                <Users className="h-6 w-6 text-primary-foreground" />
              </div>
              Candidates Analytics
            </h2>
            <div className="text-sm text-muted-foreground">
              Talent pool insights
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Key Metrics */}
            <div className="space-y-6">
              <div className="bg-secondary border border-border rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-primary rounded-lg">
                    <Users className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-foreground">{stats.candidate_analytics.total_candidates}</div>
                    <div className="text-xs text-muted-foreground">Total candidates</div>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-1">Total Candidates</h3>
                <p className="text-sm text-muted-foreground">Active talent pool</p>
              </div>
              
              <div className="bg-secondary border border-border rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-primary rounded-lg">
                    <Target className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-foreground">{stats.candidate_analytics.avg_skills_per_candidate.toFixed(1)}</div>
                    <div className="text-xs text-muted-foreground">Skills per candidate</div>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-1">Avg Skills per Candidate</h3>
                <p className="text-sm text-muted-foreground">Skill diversity metric</p>
              </div>
            </div>

            {/* Top Skills Chart */}
            <div className="bg-secondary border border-border rounded-lg p-6">
              <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
                <div className="p-2 bg-primary rounded-lg">
                  <Code className="h-5 w-5 text-primary-foreground" />
                </div>
                Top Skills
              </h3>
              <div className="space-y-4">
                {Object.entries(stats.candidate_analytics.top_skills).slice(0, 6).map(([skill, count]) => (
                  <div key={skill} className="group">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground">{skill}</span>
                      <span className="text-sm font-bold text-foreground">{count}</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all duration-500" 
                        style={{ width: `${(count / Math.max(...Object.values(stats.candidate_analytics.top_skills))) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Experience & Education Distribution */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
            <div className="bg-secondary border border-border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 text-foreground">
                <div className="p-2 bg-primary rounded-lg">
                  <Award className="h-5 w-5 text-primary-foreground" />
                </div>
                Experience Levels
              </h3>
              <div className="space-y-4">
                {Object.entries(stats.candidate_analytics.experience_distribution).map(([level, count]) => (
                  <div key={level} className="group">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground capitalize">{level}</span>
                      <span className="text-sm font-bold text-foreground">{count}</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all duration-500" 
                        style={{ width: `${(count / stats.candidate_analytics.total_candidates) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-secondary border border-border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 text-foreground">
                <div className="p-2 bg-primary rounded-lg">
                  <GraduationCap className="h-5 w-5 text-primary-foreground" />
                </div>
                Education Levels
              </h3>
              <div className="space-y-4">
                {Object.entries(stats.candidate_analytics.education_levels).map(([level, count]) => (
                  <div key={level} className="group">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground capitalize">{level}</span>
                      <span className="text-sm font-bold text-foreground">{count}</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all duration-500" 
                        style={{ width: `${(count / stats.candidate_analytics.total_candidates) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Activities Analytics */}
        <div className="bg-card border border-border rounded-lg p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
              <div className="p-2 bg-primary rounded-lg">
                <Activity className="h-6 w-6 text-primary-foreground" />
              </div>
              Activities Analytics
            </h2>
            <div className="text-sm text-muted-foreground">
              System activity overview
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-secondary border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-primary rounded-lg">
                  <Activity className="h-6 w-6 text-primary-foreground" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-foreground">{stats.activity_analytics.total_activities}</div>
                  <div className="text-xs text-muted-foreground">All time</div>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Total Activities</h3>
              <p className="text-sm text-muted-foreground">System interactions</p>
            </div>
            
            <div className="bg-secondary border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-primary rounded-lg">
                  <Clock className="h-6 w-6 text-primary-foreground" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-foreground">{stats.activity_analytics.recent_activities_30d}</div>
                  <div className="text-xs text-muted-foreground">Last 30 days</div>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Last 30 Days</h3>
              <p className="text-sm text-muted-foreground">Recent activity</p>
            </div>
            
            <div className="bg-secondary border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-primary rounded-lg">
                  <TrendingUp className="h-6 w-6 text-primary-foreground" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-foreground">{stats.activity_analytics.recent_activities_7d}</div>
                  <div className="text-xs text-muted-foreground">This week</div>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Last 7 Days</h3>
              <p className="text-sm text-muted-foreground">Weekly activity</p>
            </div>
          </div>
          
          {Object.keys(stats.activity_analytics.activity_by_type).length > 0 && (
            <div className="bg-secondary border border-border rounded-lg p-6">
              <h4 className="text-lg font-semibold mb-6 flex items-center gap-2 text-foreground">
                <div className="p-2 bg-primary rounded-lg">
                  <Activity className="h-5 w-5 text-primary-foreground" />
                </div>
                Activity by Type
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(stats.activity_analytics.activity_by_type).map(([action, count]) => (
                  <div key={action} className="bg-card border border-border rounded-lg p-4 text-center hover:bg-accent transition-all duration-300">
                    <div className="text-2xl font-bold text-foreground mb-1">{count}</div>
                    <div className="text-xs text-muted-foreground capitalize">{action.replace('_', ' ')}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Enhanced Chat Queries Analytics */}
        <div className="bg-card border border-border rounded-lg p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
              <div className="p-2 bg-primary rounded-lg">
                <MessageSquare className="h-6 w-6 text-primary-foreground" />
              </div>
              Chat Queries Analytics
            </h2>
            <div className="text-sm text-muted-foreground">
              AI conversation insights
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-secondary border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-primary rounded-lg">
                  <MessageSquare className="h-6 w-6 text-primary-foreground" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-foreground">{stats.chat_analytics.total_chat_queries}</div>
                  <div className="text-xs text-muted-foreground">All time</div>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Total Chat Queries</h3>
              <p className="text-sm text-muted-foreground">AI conversations</p>
            </div>
            
            <div className="bg-secondary border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-primary rounded-lg">
                  <Clock className="h-6 w-6 text-primary-foreground" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-foreground">{stats.chat_analytics.queries_today}</div>
                  <div className="text-xs text-muted-foreground">Today</div>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Queries Today</h3>
              <p className="text-sm text-muted-foreground">Daily activity</p>
            </div>
            
            <div className="bg-secondary border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-primary rounded-lg">
                  <Zap className="h-6 w-6 text-primary-foreground" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-foreground">{stats.chat_analytics.avg_response_time}s</div>
                  <div className="text-xs text-muted-foreground">Avg response</div>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Avg Response Time</h3>
              <p className="text-sm text-muted-foreground">AI performance</p>
            </div>
          </div>
          
          <div className="bg-secondary border border-border rounded-lg p-6">
            <h4 className="text-lg font-semibold mb-6 flex items-center gap-2 text-foreground">
              <div className="p-2 bg-primary rounded-lg">
                <Eye className="h-5 w-5 text-primary-foreground" />
              </div>
              Popular Query Types
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-card border border-border rounded-lg p-4 text-center hover:bg-accent transition-all duration-300">
                <div className="text-2xl font-bold text-foreground mb-1">{stats.chat_analytics.popular_query_types.skill_searches}</div>
                <div className="text-xs text-muted-foreground">Skill Searches</div>
              </div>
              <div className="bg-card border border-border rounded-lg p-4 text-center hover:bg-accent transition-all duration-300">
                <div className="text-2xl font-bold text-foreground mb-1">{stats.chat_analytics.popular_query_types.experience_searches}</div>
                <div className="text-xs text-muted-foreground">Experience Queries</div>
              </div>
              <div className="bg-card border border-border rounded-lg p-4 text-center hover:bg-accent transition-all duration-300">
                <div className="text-2xl font-bold text-foreground mb-1">{stats.chat_analytics.popular_query_types.location_searches}</div>
                <div className="text-xs text-muted-foreground">Location Searches</div>
              </div>
              <div className="bg-card border border-border rounded-lg p-4 text-center hover:bg-accent transition-all duration-300">
                <div className="text-2xl font-bold text-foreground mb-1">{stats.chat_analytics.popular_query_types.general_queries}</div>
                <div className="text-xs text-muted-foreground">General Questions</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

