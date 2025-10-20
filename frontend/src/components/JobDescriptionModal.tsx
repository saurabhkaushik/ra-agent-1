import React, { useState, useEffect } from 'react';
import { X, Plus } from 'lucide-react';
import { createJobDescription, updateJobDescription, type JobDescriptionCreate, type JobDescription, type JobDescriptionUpdate } from '../services/api';

interface JobDescriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  job?: JobDescription | null;
  isEditMode?: boolean;
  isViewMode?: boolean;
}

export const JobDescriptionModal: React.FC<JobDescriptionModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  job = null,
  isEditMode = false,
  isViewMode = false
}) => {
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    description: '',
    requirements: '',
    location: '',
    salary_range: '',
    employment_type: '',
    experience_level: '',
    benefits: ''
  });
  
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Populate form when editing or viewing
  useEffect(() => {
    if ((isEditMode || isViewMode) && job) {
      setFormData({
        title: job.title,
        company: job.company,
        description: job.description,
        requirements: job.requirements || '',
        location: job.location || '',
        salary_range: job.salary_range || '',
        employment_type: job.employment_type || '',
        experience_level: job.experience_level || '',
        benefits: job.benefits || ''
      });
      setSkills(job.skills_required || []);
    } else {
      // Reset form for create mode
      setFormData({
        title: '',
        company: '',
        description: '',
        requirements: '',
        location: '',
        salary_range: '',
        employment_type: '',
        experience_level: '',
        benefits: ''
      });
      setSkills([]);
    }
  }, [isEditMode, isViewMode, job, isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Helper function to get input props
  const getInputProps = (required: boolean = true) => ({
    disabled: isViewMode,
    required: !isViewMode && required,
    className: `w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring bg-background text-foreground placeholder-muted-foreground ${isViewMode ? 'bg-muted cursor-not-allowed' : ''}`
  });

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills(prev => [...prev, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(prev => prev.filter(skill => skill !== skillToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isEditMode && job) {
        const updateData: JobDescriptionUpdate = {
          ...formData,
          skills_required: skills
        };
        await updateJobDescription(job.id, updateData);
      } else {
        const jobData: JobDescriptionCreate = {
          ...formData,
          skills_required: skills
        };
        await createJobDescription(jobData);
      }
      onSuccess();
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to ${isEditMode ? 'update' : 'create'} job description`);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      title: '',
      company: '',
      description: '',
      requirements: '',
      location: '',
      salary_range: '',
      employment_type: '',
      experience_level: '',
      benefits: ''
    });
    setSkills([]);
    setNewSkill('');
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-card border-border backdrop-blur-sm">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-foreground">
              {isViewMode ? 'View Job Description' : isEditMode ? 'Edit Job Description' : 'Create Job Description'}
            </h3>
            <button
              onClick={handleClose}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Job Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g., Software Engineer"
                  {...getInputProps()}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Company *
                </label>
                <input
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleInputChange}
                  placeholder="e.g., Tech Corp"
                  {...getInputProps()}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Location
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="e.g., San Francisco, CA"
                  {...getInputProps(false)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Salary Range
                </label>
                <input
                  type="text"
                  name="salary_range"
                  value={formData.salary_range}
                  onChange={handleInputChange}
                  placeholder="e.g., $80,000 - $120,000"
                  {...getInputProps(false)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Employment Type
                </label>
                <select
                  name="employment_type"
                  value={formData.employment_type}
                  onChange={handleInputChange}
                  {...getInputProps(false)}
                >
                  <option value="">Select Type</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Experience Level
                </label>
                <select
                  name="experience_level"
                  value={formData.experience_level}
                  onChange={handleInputChange}
                  {...getInputProps(false)}
                >
                  <option value="">Select Level</option>
                  <option value="Entry">Entry Level</option>
                  <option value="Mid">Mid Level</option>
                  <option value="Senior">Senior Level</option>
                  <option value="Lead">Lead Level</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Job Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={4}
                placeholder="Describe the role, responsibilities, and what the candidate will be doing..."
                {...getInputProps()}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Requirements
              </label>
              <textarea
                name="requirements"
                value={formData.requirements}
                onChange={handleInputChange}
                rows={3}
                placeholder="List the required qualifications, experience, and skills..."
                {...getInputProps(false)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Skills Required
              </label>
              {!isViewMode && (
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                    className="flex-1 px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring bg-background text-foreground placeholder-muted-foreground"
                    placeholder="Add a skill and press Enter"
                  />
                  <button
                    type="button"
                    onClick={addSkill}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              )}
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary text-primary-foreground"
                    >
                      {skill}
                      {!isViewMode && (
                        <button
                          type="button"
                          onClick={() => removeSkill(skill)}
                          className="ml-2 text-primary-foreground/70 hover:text-primary-foreground"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Benefits
              </label>
              <textarea
                name="benefits"
                value={formData.benefits}
                onChange={handleInputChange}
                rows={3}
                placeholder="List the benefits and perks offered..."
                {...getInputProps(false)}
              />
            </div>

            {error && (
              <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded">
                {error}
              </div>
            )}

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 bg-muted text-muted-foreground rounded-md hover:bg-muted/80 focus:outline-none focus:ring-2 focus:ring-ring"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (isEditMode ? 'Updating...' : 'Creating...') : (isEditMode ? 'Update Job Description' : 'Create Job Description')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
