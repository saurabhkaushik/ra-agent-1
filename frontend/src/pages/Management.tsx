import React, { useState, useEffect } from 'react';
import { JobDescriptionModal } from '../components/JobDescriptionModal';
import { CandidateUploadModal } from '../components/CandidateUploadModal';
import { 
  Users, 
  Briefcase, 
  ClipboardList, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  Calendar,
  TrendingUp,
  Award,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
  User,
  FileText,
  BarChart3,
  X
} from 'lucide-react';
import {
  getAssessmentReports,
  deleteAssessmentReport,
  getAssessmentStats,
  getJobDescriptions,
  deleteJobDescription,
  getAllCandidates
} from '../services/api';
import type {
  AssessmentReport,
  AssessmentReportSearchParams,
  AssessmentStats,
  JobDescription,
  Candidate
} from '../services/api';

interface TabData {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  count?: number;
}

const Management: React.FC = () => {
  const [activeTab, setActiveTab] = useState('candidates');
  const [error, setError] = useState<string | null>(null);
  
  // Job Description Modal state
  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<JobDescription | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isViewMode, setIsViewMode] = useState(false);
  
  // Assessment Report Modal state
  const [selectedReport, setSelectedReport] = useState<AssessmentReport | null>(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  
  // Candidate Modal state
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [candidateModalOpen, setCandidateModalOpen] = useState(false);
  
  // Candidate Upload Modal state
  const [candidateUploadModalOpen, setCandidateUploadModalOpen] = useState(false);

  // Candidates state
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [candidatesLoading, setCandidatesLoading] = useState(false);

  // Job Descriptions state
  const [jobDescriptions, setJobDescriptions] = useState<JobDescription[]>([]);
  const [jobDescriptionsLoading, setJobDescriptionsLoading] = useState(false);
  const [jobDescriptionsTotal, setJobDescriptionsTotal] = useState(0);
  const [jobDescriptionsPage] = useState(1);

  // Assessment Reports state
  const [assessmentReports, setAssessmentReports] = useState<AssessmentReport[]>([]);
  const [assessmentStats, setAssessmentStats] = useState<AssessmentStats | null>(null);
  const [assessmentReportsLoading, setAssessmentReportsLoading] = useState(false);
  const [assessmentReportsTotal, setAssessmentReportsTotal] = useState(0);
  const [assessmentReportsPage] = useState(1);

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRecommendation, setFilterRecommendation] = useState('');
  const [filterMinScore, setFilterMinScore] = useState('');
  const [filterMaxScore, setFilterMaxScore] = useState('');
  
  // Candidate search state
  const [candidateSearchTerm, setCandidateSearchTerm] = useState('');
  const [filteredCandidates, setFilteredCandidates] = useState<Candidate[]>([]);
  
  // Job Description search state
  const [jobSearchTerm, setJobSearchTerm] = useState('');
  const [filteredJobDescriptions, setFilteredJobDescriptions] = useState<JobDescription[]>([]);

  const tabs: TabData[] = [
    {
      id: 'candidates',
      label: 'Candidates',
      icon: Users,
      count: candidates.length
    },
    {
      id: 'job-descriptions',
      label: 'Job Descriptions',
      icon: Briefcase,
      count: jobDescriptionsTotal
    },
    {
      id: 'assessment-reports',
      label: 'Assessment Reports',
      icon: ClipboardList,
      count: assessmentReportsTotal
    }
  ];

  useEffect(() => {
    loadDataForActiveTab();
  }, [activeTab]);

  // Handle candidate search when search term changes
  useEffect(() => {
    if (activeTab === 'candidates') {
      handleCandidateSearch();
    }
  }, [candidateSearchTerm, candidates]);

  // Handle job search when search term changes
  useEffect(() => {
    if (activeTab === 'job-descriptions') {
      handleJobSearch();
    }
  }, [jobSearchTerm, jobDescriptions]);

  const loadDataForActiveTab = async () => {
    switch (activeTab) {
      case 'candidates':
        await loadCandidates();
        break;
      case 'job-descriptions':
        await loadJobDescriptions();
        break;
      case 'assessment-reports':
        await loadAssessmentReports();
        await loadAssessmentStats();
        break;
    }
  };

  const loadCandidates = async () => {
    try {
      setCandidatesLoading(true);
      const response = await getAllCandidates();
      setCandidates(response);
      setFilteredCandidates(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load candidates');
    } finally {
      setCandidatesLoading(false);
    }
  };

  const loadJobDescriptions = async () => {
    try {
      setJobDescriptionsLoading(true);
      const response = await getJobDescriptions({
        page: jobDescriptionsPage
      });
      setJobDescriptions(response.job_descriptions);
      setFilteredJobDescriptions(response.job_descriptions);
      setJobDescriptionsTotal(response.total_count);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load job descriptions');
    } finally {
      setJobDescriptionsLoading(false);
    }
  };

  const loadAssessmentReports = async () => {
    try {
      setAssessmentReportsLoading(true);
      const params: AssessmentReportSearchParams = {
        page: assessmentReportsPage,
        size: 10,
        ...(searchTerm && { candidate_name: searchTerm }),
        ...(filterRecommendation && { hiring_recommendation: filterRecommendation }),
        ...(filterMinScore && { min_score: parseFloat(filterMinScore) }),
        ...(filterMaxScore && { max_score: parseFloat(filterMaxScore) })
      };
      const response = await getAssessmentReports(params);
      setAssessmentReports(response.reports);
      setAssessmentReportsTotal(response.total);
    } catch (err) {
      console.error('Error loading assessment reports:', err);
      setError(err instanceof Error ? err.message : 'Failed to load assessment reports');
    } finally {
      setAssessmentReportsLoading(false);
    }
  };

  const loadAssessmentStats = async () => {
    try {
      const stats = await getAssessmentStats();
      setAssessmentStats(stats);
    } catch (err) {
      console.error('Failed to load assessment stats:', err);
    }
  };

  const handleSearch = () => {
    if (activeTab === 'assessment-reports') {
      loadAssessmentReports();
    }
  };

  const handleCandidateSearch = () => {
    if (!candidateSearchTerm.trim()) {
      setFilteredCandidates(candidates);
      return;
    }
    
    const filtered = candidates.filter(candidate => 
      candidate.name.toLowerCase().includes(candidateSearchTerm.toLowerCase()) ||
      candidate.skills?.some(skill => 
        skill.toLowerCase().includes(candidateSearchTerm.toLowerCase())
      ) ||
      candidate.experience?.toLowerCase().includes(candidateSearchTerm.toLowerCase()) ||
      candidate.education?.toLowerCase().includes(candidateSearchTerm.toLowerCase())
    );
    setFilteredCandidates(filtered);
  };

  const handleJobSearch = () => {
    if (!jobSearchTerm.trim()) {
      setFilteredJobDescriptions(jobDescriptions);
      return;
    }
    
    const filtered = jobDescriptions.filter(job => 
      job.title.toLowerCase().includes(jobSearchTerm.toLowerCase()) ||
      job.company.toLowerCase().includes(jobSearchTerm.toLowerCase()) ||
      job.location?.toLowerCase().includes(jobSearchTerm.toLowerCase()) ||
      job.description?.toLowerCase().includes(jobSearchTerm.toLowerCase())
    );
    setFilteredJobDescriptions(filtered);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setFilterRecommendation('');
    setFilterMinScore('');
    setFilterMaxScore('');
    setCandidateSearchTerm('');
    setJobSearchTerm('');
    if (activeTab === 'assessment-reports') {
      loadAssessmentReports();
    } else if (activeTab === 'candidates') {
      setFilteredCandidates(candidates);
    } else if (activeTab === 'job-descriptions') {
      setFilteredJobDescriptions(jobDescriptions);
    }
  };

  const handleDeleteJobDescription = async (id: number) => {
    try {
      await deleteJobDescription(id);
      setJobDescriptions(jobDescriptions.filter(jd => jd.id !== id));
      setJobDescriptionsTotal(prev => prev - 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete job description');
    }
  };

  const handleDeleteAssessmentReport = async (id: number) => {
    try {
      await deleteAssessmentReport(id);
      setAssessmentReports(assessmentReports.filter(ar => ar.id !== id));
      setAssessmentReportsTotal(prev => prev - 1);
      await loadAssessmentStats();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete assessment report');
    }
  };

  const handleJobCreated = () => {
    // Refresh job descriptions list
    loadJobDescriptions();
  };

  const handleViewJob = (job: JobDescription) => {
    setSelectedJob(job);
    setIsEditMode(false);
    setIsViewMode(true);
    setJobModalOpen(true);
  };

  const handleEditJob = (job: JobDescription) => {
    setSelectedJob(job);
    setIsEditMode(true);
    setIsViewMode(false);
    setJobModalOpen(true);
  };

  const handleViewReport = (report: AssessmentReport) => {
    setSelectedReport(report);
    setReportModalOpen(true);
  };

  const handleViewCandidate = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    setCandidateModalOpen(true);
  };

  const handleCandidateUploadSuccess = () => {
    // Refresh candidates list
    loadCandidates();
  };

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case 'Strongly Recommend':
        return 'text-green-300 bg-primary';
      case 'Recommend':
        return 'text-blue-300 bg-primary';
      case 'Recommend with Reservations':
        return 'text-yellow-300 bg-yellow-900';
      case 'Do Not Recommend':
        return 'text-red-300 bg-red-900';
      default:
        return 'text-muted-foreground bg-card';
    }
  };

  const getRecommendationIcon = (recommendation: string) => {
    switch (recommendation) {
      case 'Strongly Recommend':
        return <CheckCircle className="w-4 h-4" />;
      case 'Recommend':
        return <Award className="w-4 h-4" />;
      case 'Recommend with Reservations':
        return <AlertCircle className="w-4 h-4" />;
      case 'Do Not Recommend':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const renderCandidatesTab = () => (
    <div className="space-y-6">
      {/* Candidates Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card p-6 rounded-lg shadow-lg border border-border">
          <div className="flex items-center">
            <div className="p-2 bg-primary rounded-lg">
              <Users className="w-6 h-6 text-primary-foreground" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Total Candidates</p>
              <p className="text-2xl font-bold text-foreground">{candidates.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-card p-6 rounded-lg shadow-lg border border-border">
          <div className="flex items-center">
            <div className="p-2 bg-primary rounded-lg">
              <TrendingUp className="w-6 h-6 text-primary-foreground" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Active Profiles</p>
              <p className="text-2xl font-bold text-foreground">{candidates.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-card p-6 rounded-lg shadow-lg border border-border">
          <div className="flex items-center">
            <div className="p-2 bg-primary rounded-lg">
              <FileText className="w-6 h-6 text-primary-foreground" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Skills Coverage</p>
              <p className="text-2xl font-bold text-foreground">85%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-card p-6 rounded-lg shadow-lg border border-border">
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-muted-foreground mb-1">Search Candidates</label>
            <input
              type="text"
              value={candidateSearchTerm}
              onChange={(e) => setCandidateSearchTerm(e.target.value)}
              placeholder="Search by name, skills, experience, or education..."
              className="w-full px-3 py-2 bg-muted border border-gray-600 text-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400"
            />
          </div>
          <button
            onClick={handleCandidateSearch}
            className="flex items-center px-4 py-2 bg-blue-600 text-foreground rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <Search className="w-4 h-4 mr-2" />
            Search
          </button>
          <button
            onClick={() => {
              setCandidateSearchTerm('');
              setFilteredCandidates(candidates);
            }}
            className="flex items-center px-4 py-2 bg-muted text-foreground rounded-md hover:bg-muted focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            <XCircle className="w-4 h-4 mr-2" />
            Clear
          </button>
        </div>
      </div>

      {/* Candidates Table */}
      <div className="bg-card rounded-lg shadow-lg border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex justify-between items-center">
          <h3 className="text-lg font-medium text-foreground">
            All Candidates ({filteredCandidates.length})
          </h3>
          <button 
            onClick={() => setCandidateUploadModalOpen(true)}
            className="flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Candidate
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-background">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Skills
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Experience
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Education
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-card divide-y divide-gray-700">
              {candidatesLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                  </td>
                </tr>
              ) : (
                filteredCandidates.map((candidate) => (
                  <tr key={candidate.id} className="hover:bg-muted">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <User className="w-5 h-5 text-muted-foreground mr-3" />
                        <div className="text-sm font-medium text-foreground">{candidate.name}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-muted-foreground">
                        {candidate.skills?.slice(0, 3).join(', ')}
                        {candidate.skills && candidate.skills.length > 3 && '...'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                      {candidate.experience || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                      {candidate.education || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => handleViewCandidate(candidate)}
                          className="text-primary-foreground hover:text-blue-300"
                          title="View Candidate Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="text-muted-foreground hover:text-muted-foreground">
                          <Edit className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderJobDescriptionsTab = () => (
    <div className="space-y-6">
      {/* Job Descriptions Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card p-6 rounded-lg shadow-lg border border-border">
          <div className="flex items-center">
            <div className="p-2 bg-primary rounded-lg">
              <Briefcase className="w-6 h-6 text-primary-foreground" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Total Jobs</p>
              <p className="text-2xl font-bold text-foreground">{jobDescriptionsTotal}</p>
            </div>
          </div>
        </div>
        <div className="bg-card p-6 rounded-lg shadow-lg border border-border">
          <div className="flex items-center">
            <div className="p-2 bg-primary rounded-lg">
              <CheckCircle className="w-6 h-6 text-primary-foreground" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Active Jobs</p>
              <p className="text-2xl font-bold text-foreground">
                {jobDescriptions.filter(jd => jd.is_active).length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-card p-6 rounded-lg shadow-lg border border-border">
          <div className="flex items-center">
            <div className="p-2 bg-primary rounded-lg">
              <BarChart3 className="w-6 h-6 text-primary-foreground" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">This Month</p>
              <p className="text-2xl font-bold text-foreground">
                {jobDescriptions.filter(jd => {
                  const created = new Date(jd.created_at);
                  const now = new Date();
                  return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
                }).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-card p-6 rounded-lg shadow-lg border border-border">
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-muted-foreground mb-1">Search Job Descriptions</label>
            <input
              type="text"
              value={jobSearchTerm}
              onChange={(e) => setJobSearchTerm(e.target.value)}
              placeholder="Search by title, company, location, or description..."
              className="w-full px-3 py-2 bg-muted border border-gray-600 text-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400"
            />
          </div>
          <button
            onClick={handleJobSearch}
            className="flex items-center px-4 py-2 bg-blue-600 text-foreground rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <Search className="w-4 h-4 mr-2" />
            Search
          </button>
          <button
            onClick={() => {
              setJobSearchTerm('');
              setFilteredJobDescriptions(jobDescriptions);
            }}
            className="flex items-center px-4 py-2 bg-muted text-foreground rounded-md hover:bg-muted focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            <XCircle className="w-4 h-4 mr-2" />
            Clear
          </button>
        </div>
      </div>

      {/* Job Descriptions Table */}
      <div className="bg-card rounded-lg shadow-lg border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex justify-between items-center">
          <h3 className="text-lg font-medium text-foreground">
            Job Descriptions ({filteredJobDescriptions.length})
          </h3>
          <button 
            onClick={() => setJobModalOpen(true)}
            className="flex items-center px-4 py-2 bg-blue-600 text-foreground rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Job
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-background">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-card divide-y divide-gray-700">
              {jobDescriptionsLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                  </td>
                </tr>
              ) : (
                filteredJobDescriptions.map((job) => (
                  <tr key={job.id} className="hover:bg-muted">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Briefcase className="w-5 h-5 text-muted-foreground mr-3" />
                        <div className="text-sm font-medium text-foreground">{job.title}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                      {job.company}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                      {job.location || 'Remote'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        job.is_active ? 'bg-primary text-green-300' : 'bg-red-900 text-red-300'
                      }`}>
                        {job.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-2" />
                        {new Date(job.created_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => handleViewJob(job)}
                          className="text-primary-foreground hover:text-blue-300"
                          title="View Job Description"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleEditJob(job)}
                          className="text-muted-foreground hover:text-muted-foreground"
                          title="Edit Job Description"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteJobDescription(job.id)}
                          className="text-red-400 hover:text-red-300"
                          title="Delete Job Description"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderAssessmentReportsTab = () => (
    <div className="space-y-6">
      {/* Assessment Reports Stats */}
      {assessmentStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-card p-6 rounded-lg shadow-lg border border-border">
            <div className="flex items-center">
              <div className="p-2 bg-primary rounded-lg">
                <TrendingUp className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Total Reports</p>
                <p className="text-2xl font-bold text-foreground">{assessmentStats.total_reports}</p>
              </div>
            </div>
          </div>
          <div className="bg-card p-6 rounded-lg shadow-lg border border-border">
            <div className="flex items-center">
              <div className="p-2 bg-primary rounded-lg">
                <CheckCircle className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Strongly Recommend</p>
                <p className="text-2xl font-bold text-foreground">
                  {assessmentStats.recommendation_distribution['Strongly Recommend'] || 0}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-card p-6 rounded-lg shadow-lg border border-border">
            <div className="flex items-center">
              <div className="p-2 bg-primary rounded-lg">
                <Award className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Recommend</p>
                <p className="text-2xl font-bold text-foreground">
                  {assessmentStats.recommendation_distribution['Recommend'] || 0}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-card p-6 rounded-lg shadow-lg border border-border">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-900 rounded-lg">
                <AlertCircle className="w-6 h-6 text-yellow-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">With Reservations</p>
                <p className="text-2xl font-bold text-foreground">
                  {assessmentStats.recommendation_distribution['Recommend with Reservations'] || 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-card p-6 rounded-lg shadow-lg border border-border">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Search Candidate</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Enter candidate name..."
              className="w-full px-3 py-2 bg-muted border border-gray-600 text-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Recommendation</label>
            <select
              value={filterRecommendation}
              onChange={(e) => setFilterRecommendation(e.target.value)}
              className="w-full px-3 py-2 bg-muted border border-gray-600 text-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Recommendations</option>
              <option value="Strongly Recommend">Strongly Recommend</option>
              <option value="Recommend">Recommend</option>
              <option value="Recommend with Reservations">Recommend with Reservations</option>
              <option value="Do Not Recommend">Do Not Recommend</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Min Score</label>
            <input
              type="number"
              value={filterMinScore}
              onChange={(e) => setFilterMinScore(e.target.value)}
              placeholder="0.0"
              min="0"
              max="10"
              step="0.1"
              className="w-full px-3 py-2 bg-muted border border-gray-600 text-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Max Score</label>
            <input
              type="number"
              value={filterMaxScore}
              onChange={(e) => setFilterMaxScore(e.target.value)}
              placeholder="10.0"
              min="0"
              max="10"
              step="0.1"
              className="w-full px-3 py-2 bg-muted border border-gray-600 text-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleSearch}
            className="flex items-center px-4 py-2 bg-blue-600 text-foreground rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <Search className="w-4 h-4 mr-2" />
            Search
          </button>
          <button
            onClick={handleClearFilters}
            className="flex items-center px-4 py-2 bg-muted text-foreground rounded-md hover:bg-muted focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            <XCircle className="w-4 h-4 mr-2" />
            Clear
          </button>
        </div>
      </div>

      {/* Assessment Reports Table */}
      <div className="bg-card rounded-lg shadow-lg border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-lg font-medium text-foreground">Assessment Reports</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-background">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Candidate
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Job Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Recommendation
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-card divide-y divide-gray-700">
              {assessmentReportsLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                  </td>
                </tr>
              ) : (
                assessmentReports.map((report) => (
                  <tr key={report.id} className="hover:bg-muted">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <User className="w-5 h-5 text-muted-foreground mr-3" />
                        <div>
                          <div className="text-sm font-medium text-foreground">{report.candidate_name}</div>
                          {report.candidate_id && (
                            <div className="text-sm text-muted-foreground">ID: {report.candidate_id}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Briefcase className="w-5 h-5 text-muted-foreground mr-3" />
                        <div className="text-sm text-muted-foreground">{report.job_title}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-foreground">
                        {report.average_score} / 10
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Total: {report.total_score}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRecommendationColor(report.hiring_recommendation)}`}>
                        {getRecommendationIcon(report.hiring_recommendation)}
                        <span className="ml-1">{report.hiring_recommendation}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-2" />
                        {new Date(report.created_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => handleViewReport(report)}
                          className="text-primary-foreground hover:text-blue-300"
                          title="View Assessment Report"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteAssessmentReport(report.id)}
                          className="text-red-400 hover:text-red-300"
                          title="Delete Assessment Report"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto bg-background min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Management Center</h1>
        <p className="text-muted-foreground">Manage candidates, job descriptions, and assessment reports</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-border mb-6">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                }`}
              >
                <Icon className="w-5 h-5 mr-2" />
                {tab.label}
                {tab.count !== undefined && (
                  <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                    activeTab === tab.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'candidates' && renderCandidatesTab()}
        {activeTab === 'job-descriptions' && renderJobDescriptionsTab()}
        {activeTab === 'assessment-reports' && renderAssessmentReportsTab()}
      </div>

      {/* Job Description Modal */}
      <JobDescriptionModal
        isOpen={jobModalOpen}
        onClose={() => {
          setJobModalOpen(false);
          setSelectedJob(null);
          setIsEditMode(false);
          setIsViewMode(false);
        }}
        onSuccess={handleJobCreated}
        job={selectedJob}
        isEditMode={isEditMode}
        isViewMode={isViewMode}
      />

      {/* Assessment Report Modal */}
      {reportModalOpen && selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-30 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-card border-border backdrop-blur-sm">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-foreground">Assessment Report Details</h3>
                <button
                  onClick={() => {
                    setReportModalOpen(false);
                    setSelectedReport(null);
                  }}
                  className="text-muted-foreground hover:text-muted-foreground"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Candidate Info */}
                <div className="bg-background/95 border border-border p-4 rounded-lg">
                  <h4 className="text-md font-semibold text-foreground mb-3">Candidate Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground">Name</label>
                      <p className="text-foreground">{selectedReport.candidate_name}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground">Candidate ID</label>
                      <p className="text-foreground">{selectedReport.candidate_id || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                {/* Job Info */}
                <div className="bg-background/95 border border-border p-4 rounded-lg">
                  <h4 className="text-md font-semibold text-foreground mb-3">Job Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground">Job Title</label>
                      <p className="text-foreground">{selectedReport.job_title}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground">Description</label>
                      <p className="text-foreground">{selectedReport.job_description}</p>
                    </div>
                  </div>
                </div>

                {/* Scores */}
                <div className="bg-background/95 border border-border p-4 rounded-lg">
                  <h4 className="text-md font-semibold text-foreground mb-3">Assessment Scores</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground">Average Score</label>
                      <p className="text-2xl font-bold text-primary-foreground">{selectedReport.average_score} / 10</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground">Total Score</label>
                      <p className="text-2xl font-bold text-primary-foreground">{selectedReport.total_score}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground">Recommendation</label>
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getRecommendationColor(selectedReport.hiring_recommendation)}`}>
                        {getRecommendationIcon(selectedReport.hiring_recommendation)}
                        <span className="ml-2">{selectedReport.hiring_recommendation}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Assessment Details */}
                <div className="bg-background/95 border border-border p-4 rounded-lg">
                  <h4 className="text-md font-semibold text-foreground mb-3">Assessment Details</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground">Overall Assessment</label>
                      <p className="text-foreground">{selectedReport.overall_assessment}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground">Strengths</label>
                      <p className="text-foreground">{selectedReport.strengths}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground">Areas for Improvement</label>
                      <p className="text-foreground">{selectedReport.areas_for_improvement}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground">Recommendations</label>
                      <p className="text-foreground">{selectedReport.recommendations}</p>
                    </div>
                  </div>
                </div>

                {/* Metadata */}
                <div className="bg-background/95 border border-border p-4 rounded-lg">
                  <h4 className="text-md font-semibold text-foreground mb-3">Report Metadata</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground">Created</label>
                      <p className="text-foreground">{new Date(selectedReport.created_at).toLocaleString()}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground">Last Updated</label>
                      <p className="text-foreground">{new Date(selectedReport.updated_at).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => {
                    setReportModalOpen(false);
                    setSelectedReport(null);
                  }}
                  className="px-4 py-2 bg-muted text-foreground rounded-md hover:bg-muted focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Candidate Details Modal */}
      {candidateModalOpen && selectedCandidate && (
        <div className="fixed inset-0 bg-black bg-opacity-30 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-card border-border backdrop-blur-sm">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-foreground">Candidate Details</h3>
                <button
                  onClick={() => {
                    setCandidateModalOpen(false);
                    setSelectedCandidate(null);
                  }}
                  className="text-muted-foreground hover:text-muted-foreground"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Basic Information */}
                <div className="bg-background/95 border border-border p-4 rounded-lg">
                  <h4 className="text-md font-semibold text-foreground mb-3">Basic Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground">Name</label>
                      <p className="text-foreground">{selectedCandidate.name}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground">Experience</label>
                      <p className="text-foreground">{selectedCandidate.experience || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground">Education</label>
                      <p className="text-foreground">{selectedCandidate.education || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground">Candidate ID</label>
                      <p className="text-foreground">{selectedCandidate.id}</p>
                    </div>
                  </div>
                </div>

                {/* Skills */}
                <div className="bg-background/95 border border-border p-4 rounded-lg">
                  <h4 className="text-md font-semibold text-foreground mb-3">Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCandidate.skills && selectedCandidate.skills.length > 0 ? (
                      selectedCandidate.skills.map((skill, index) => (
                        <span key={index} className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary text-primary-foreground">
                          {skill}
                        </span>
                      ))
                    ) : (
                      <p className="text-muted-foreground">No skills listed</p>
                    )}
                  </div>
                </div>

                {/* Projects */}
                {selectedCandidate.projects && selectedCandidate.projects.length > 0 && (
                  <div className="bg-background/95 border border-border p-4 rounded-lg">
                    <h4 className="text-md font-semibold text-foreground mb-3">Projects</h4>
                    <div className="space-y-2">
                      {selectedCandidate.projects.map((project, index) => (
                        <div key={index} className="flex items-start">
                          <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></div>
                          <p className="text-foreground">{project}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Additional Information */}
                <div className="bg-background/95 border border-border p-4 rounded-lg">
                  <h4 className="text-md font-semibold text-foreground mb-3">Additional Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground">Similarity Score</label>
                      <p className="text-foreground">
                        {selectedCandidate.similarity_score ? `${(selectedCandidate.similarity_score * 100).toFixed(1)}%` : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground">Relevance Score</label>
                      <p className="text-foreground">
                        {selectedCandidate.relevance_score ? `${(selectedCandidate.relevance_score * 100).toFixed(1)}%` : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex justify-end mt-6 pt-4 border-t border-border">
                <button
                  onClick={() => {
                    setCandidateModalOpen(false);
                    setSelectedCandidate(null);
                  }}
                  className="px-4 py-2 bg-muted text-foreground rounded-md hover:bg-muted focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Candidate Upload Modal */}
      <CandidateUploadModal
        isOpen={candidateUploadModalOpen}
        onClose={() => setCandidateUploadModalOpen(false)}
        onSuccess={handleCandidateUploadSuccess}
      />

      {/* Error Message */}
      {error && (
        <div className="fixed bottom-4 right-4 bg-red-900 border border-red-700 text-red-300 px-4 py-3 rounded shadow-lg">
          {error}
        </div>
      )}
    </div>
  );
};

export default Management;
