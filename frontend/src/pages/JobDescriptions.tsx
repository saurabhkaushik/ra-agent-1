import { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff, 
  Building, 
  MapPin, 
  DollarSign, 
  Briefcase,
  Calendar
} from 'lucide-react';
import { 
  createJobDescription,
  getJobDescriptions,
  updateJobDescription,
  deleteJobDescription,
  toggleJobDescriptionActive,
  type JobDescription,
  type JobDescriptionCreate,
  type JobDescriptionUpdate,
  type JobDescriptionSearchParams
} from '../services/api';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';

export function JobDescriptions() {
  const [jobDescriptions, setJobDescriptions] = useState<JobDescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingJob, setEditingJob] = useState<JobDescription | null>(null);
  const [searchParams, setSearchParams] = useState<JobDescriptionSearchParams>({
    page: 1,
    page_size: 10,
    search: '',
    is_active: undefined
  });
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  // Form state
  const [formData, setFormData] = useState<JobDescriptionCreate>({
    title: '',
    company: '',
    description: '',
    requirements: '',
    location: '',
    salary_range: '',
    employment_type: '',
    experience_level: '',
    skills_required: [],
    benefits: ''
  });

  useEffect(() => {
    fetchJobDescriptions();
  }, [searchParams]);

  const fetchJobDescriptions = async () => {
    try {
      setLoading(true);
      const response = await getJobDescriptions(searchParams);
      setJobDescriptions(response.job_descriptions);
      setTotalCount(response.total_count);
      setCurrentPage(response.page);
      setTotalPages(response.total_pages);
    } catch (err) {
      setError('Failed to fetch job descriptions');
      console.error('Error fetching job descriptions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      const newJob = await createJobDescription(formData);
      setJobDescriptions([newJob, ...jobDescriptions]);
      setShowCreateModal(false);
      resetForm();
    } catch (err) {
      setError('Failed to create job description');
      console.error('Error creating job description:', err);
    }
  };

  const handleUpdate = async () => {
    if (!editingJob) return;
    
    try {
      const updateData: JobDescriptionUpdate = {
        title: formData.title,
        company: formData.company,
        description: formData.description,
        requirements: formData.requirements,
        location: formData.location,
        salary_range: formData.salary_range,
        employment_type: formData.employment_type,
        experience_level: formData.experience_level,
        skills_required: formData.skills_required,
        benefits: formData.benefits
      };
      
      const updatedJob = await updateJobDescription(editingJob.id, updateData);
      setJobDescriptions(jobDescriptions.map(job => 
        job.id === editingJob.id ? updatedJob : job
      ));
      setShowEditModal(false);
      setEditingJob(null);
      resetForm();
    } catch (err) {
      setError('Failed to update job description');
      console.error('Error updating job description:', err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this job description?')) return;
    
    try {
      await deleteJobDescription(id);
      setJobDescriptions(jobDescriptions.filter(job => job.id !== id));
    } catch (err) {
      setError('Failed to delete job description');
      console.error('Error deleting job description:', err);
    }
  };

  const handleToggleActive = async (id: number) => {
    try {
      const result = await toggleJobDescriptionActive(id);
      setJobDescriptions(jobDescriptions.map(job => 
        job.id === id ? { ...job, is_active: result.is_active } : job
      ));
    } catch (err) {
      setError('Failed to toggle job status');
      console.error('Error toggling job status:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      company: '',
      description: '',
      requirements: '',
      location: '',
      salary_range: '',
      employment_type: '',
      experience_level: '',
      skills_required: [],
      benefits: ''
    });
  };

  const openEditModal = (job: JobDescription) => {
    setEditingJob(job);
    setFormData({
      title: job.title,
      company: job.company,
      description: job.description,
      requirements: job.requirements || '',
      location: job.location || '',
      salary_range: job.salary_range || '',
      employment_type: job.employment_type || '',
      experience_level: job.experience_level || '',
      skills_required: job.skills_required || [],
      benefits: job.benefits || ''
    });
    setShowEditModal(true);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setSearchParams(prev => ({ ...prev, page }));
  };


  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading job descriptions...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Job Descriptions</h1>
          <p className="text-muted-foreground mt-2">
            Manage your job postings and descriptions
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add Job Description
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="bg-card border border-border rounded-lg p-6">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchParams.search || ''}
                  onChange={(e) => setSearchParams(prev => ({ ...prev, search: e.target.value }))}
                  placeholder="Search job descriptions..."
                  className="w-full pl-10 pr-4 py-2 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Company</label>
              <input
                type="text"
                value={searchParams.company || ''}
                onChange={(e) => setSearchParams(prev => ({ ...prev, company: e.target.value }))}
                placeholder="Filter by company..."
                className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Location</label>
              <input
                type="text"
                value={searchParams.location || ''}
                onChange={(e) => setSearchParams(prev => ({ ...prev, location: e.target.value }))}
                placeholder="Filter by location..."
                className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Status</label>
              <select
                value={searchParams.is_active === undefined ? '' : searchParams.is_active.toString()}
                onChange={(e) => setSearchParams(prev => ({ 
                  ...prev, 
                  is_active: e.target.value === '' ? undefined : e.target.value === 'true'
                }))}
                className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">All</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button type="submit" className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              Search
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setSearchParams({ page: 1, page_size: 10 })}
            >
              Clear Filters
            </Button>
          </div>
        </form>
      </div>

      {/* Results */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {totalCount} job description{totalCount !== 1 ? 's' : ''} found
          </p>
        </div>

        {error && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
            <p className="text-destructive">{error}</p>
          </div>
        )}

        {/* Job Descriptions List */}
        <div className="space-y-4">
          {jobDescriptions.map((job) => (
            <div key={job.id} className="bg-card border border-border rounded-lg p-6 hover:bg-accent transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-semibold text-foreground">{job.title}</h3>
                    <Badge variant={job.is_active ? "default" : "secondary"}>
                      {job.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                    <div className="flex items-center gap-1">
                      <Building className="h-4 w-4" />
                      {job.company}
                    </div>
                    {job.location && (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {job.location}
                      </div>
                    )}
                    {job.salary_range && (
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-4 w-4" />
                        {job.salary_range}
                      </div>
                    )}
                    {job.employment_type && (
                      <div className="flex items-center gap-1">
                        <Briefcase className="h-4 w-4" />
                        {job.employment_type}
                      </div>
                    )}
                  </div>
                  
                  <p className="text-foreground mb-3 line-clamp-2">{job.description}</p>
                  
                  {job.skills_required && job.skills_required.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {job.skills_required.slice(0, 5).map((skill, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {job.skills_required.length > 5 && (
                        <Badge variant="outline" className="text-xs">
                          +{job.skills_required.length - 5} more
                        </Badge>
                      )}
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    Created {new Date(job.created_at).toLocaleDateString()}
                  </div>
                </div>
                
                <div className="flex items-center gap-2 ml-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleToggleActive(job.id)}
                    className="flex items-center gap-1"
                  >
                    {job.is_active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    {job.is_active ? 'Deactivate' : 'Activate'}
                  </Button>
                  
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEditModal(job)}
                    className="flex items-center gap-1"
                  >
                    <Edit className="h-4 w-4" />
                    Edit
                  </Button>
                  
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(job.id)}
                    className="flex items-center gap-1 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <Button
              variant="outline"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {(showCreateModal || showEditModal) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-4xl max-h-[90vh] bg-card rounded-lg shadow-2xl flex flex-col border-2 border-border">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="text-2xl font-bold text-foreground">
                {showCreateModal ? 'Create Job Description' : 'Edit Job Description'}
              </h2>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setShowEditModal(false);
                  setEditingJob(null);
                  resetForm();
                }}
                className="p-2 hover:bg-accent rounded-lg transition-colors"
              >
                <Plus className="w-6 h-6 text-muted-foreground rotate-45" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Job Title *</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      placeholder="e.g., Senior Software Engineer"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Company *</label>
                    <input
                      type="text"
                      value={formData.company}
                      onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                      className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      placeholder="e.g., Tech Corp"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Description *</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={4}
                    className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="Describe the role and responsibilities..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Location</label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                      className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      placeholder="e.g., San Francisco, CA"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Salary Range</label>
                    <input
                      type="text"
                      value={formData.salary_range}
                      onChange={(e) => setFormData(prev => ({ ...prev, salary_range: e.target.value }))}
                      className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      placeholder="e.g., $80,000 - $120,000"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Employment Type</label>
                    <select
                      value={formData.employment_type}
                      onChange={(e) => setFormData(prev => ({ ...prev, employment_type: e.target.value }))}
                      className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option value="">Select type</option>
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Freelance">Freelance</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Experience Level</label>
                    <select
                      value={formData.experience_level}
                      onChange={(e) => setFormData(prev => ({ ...prev, experience_level: e.target.value }))}
                      className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option value="">Select level</option>
                      <option value="Entry">Entry Level</option>
                      <option value="Mid">Mid Level</option>
                      <option value="Senior">Senior Level</option>
                      <option value="Lead">Lead Level</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Requirements</label>
                  <textarea
                    value={formData.requirements}
                    onChange={(e) => setFormData(prev => ({ ...prev, requirements: e.target.value }))}
                    rows={3}
                    className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="List the key requirements and qualifications..."
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Benefits</label>
                  <textarea
                    value={formData.benefits}
                    onChange={(e) => setFormData(prev => ({ ...prev, benefits: e.target.value }))}
                    rows={3}
                    className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="List the benefits and perks..."
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-border p-6 bg-accent">
              <div className="flex justify-end gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowCreateModal(false);
                    setShowEditModal(false);
                    setEditingJob(null);
                    resetForm();
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={showCreateModal ? handleCreate : handleUpdate}
                  disabled={!formData.title || !formData.company || !formData.description}
                >
                  {showCreateModal ? 'Create Job Description' : 'Update Job Description'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
