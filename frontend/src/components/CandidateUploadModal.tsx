import React, { useState } from 'react';
import { X, Loader2, CheckCircle, AlertCircle, FileText, Link as LinkIcon, User, Files } from 'lucide-react';
import { uploadCandidate, bulkUploadCandidates, uploadResume, scrapeProfileUrl } from '../services/api';

type UploadMode = 'manual' | 'pdf' | 'url' | 'bulk';

interface CandidateUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const CandidateUploadModal: React.FC<CandidateUploadModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [mode, setMode] = useState<UploadMode>('manual');
  const [formData, setFormData] = useState({
    name: '',
    skills: '',
    experience: '',
    education: '',
    projects: '',
  });
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [profileUrl, setProfileUrl] = useState('');
  const [urlName, setUrlName] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  
  // Bulk upload state
  const [bulkFiles, setBulkFiles] = useState<File[]>([]);
  const [bulkProgress, setBulkProgress] = useState<{ completed: number; total: number; current: string }>({ completed: 0, total: 0, current: '' });
  const [bulkResults, setBulkResults] = useState<Array<{ file: string; success: boolean; candidate?: any; error?: string }>>([]);
  const [bulkUploading, setBulkUploading] = useState(false);

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const candidate = {
        name: formData.name,
        skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean),
        experience: formData.experience,
        education: formData.education,
        projects: formData.projects.split('\n').map(p => p.trim()).filter(Boolean),
      };

      await uploadCandidate(candidate);
      setSuccess(true);
      setSuccessMessage('Candidate uploaded successfully!');
      onSuccess();
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload candidate');
    } finally {
      setLoading(false);
    }
  };

  const handlePdfUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfFile) {
      setError('Please select a PDF file');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const result = await uploadResume(pdfFile, 'Candidate from PDF');
      setSuccess(true);
      setSuccessMessage(`PDF uploaded successfully! AI extracted: ${result.parsed_data?.skills?.length || 0} skills, experience, education, and projects.`);
      
      setPdfFile(null);
      // Reset file input
      const fileInput = document.getElementById('pdf-upload-modal') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

      setTimeout(() => {
        setSuccess(false);
      }, 10000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload PDF');
    } finally {
      setLoading(false);
    }
  };

  const handleUrlScrape = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileUrl.trim()) {
      setError('Please enter a profile URL');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const result = await scrapeProfileUrl(profileUrl, urlName || undefined);
      setSuccess(true);
      setSuccessMessage(`Profile scraped successfully from ${result.platform}! AI extracted: ${result.parsed_data?.skills?.length || 0} skills, experience, education, and projects.`);
      
      setProfileUrl('');
      setUrlName('');

      setTimeout(() => {
        setSuccess(false);
      }, 10000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to scrape profile');
    } finally {
      setLoading(false);
    }
  };

  const handleBulkFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles: File[] = [];
    const invalidFiles: string[] = [];

    files.forEach(file => {
      const extension = file.name.toLowerCase().split('.').pop();
      if (['pdf', 'doc', 'docx'].includes(extension || '')) {
        validFiles.push(file);
      } else {
        invalidFiles.push(file.name);
      }
    });

    if (invalidFiles.length > 0) {
      setError(`Invalid file types: ${invalidFiles.join(', ')}. Only PDF, DOC, and DOCX files are allowed.`);
    } else {
      setError(null);
    }

    setBulkFiles(prev => [...prev, ...validFiles]);
  };

  const removeBulkFile = (index: number) => {
    setBulkFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleBulkUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bulkFiles.length === 0) {
      setError('Please select at least one file');
      return;
    }

    setBulkUploading(true);
    setError(null);
    setBulkResults([]);
    setBulkProgress({ completed: 0, total: bulkFiles.length, current: 'Starting upload...' });

    try {
      const response = await bulkUploadCandidates(bulkFiles);
      
      setBulkResults(response.results);
      setBulkProgress({ completed: bulkFiles.length, total: bulkFiles.length, current: 'Complete' });
      setSuccess(true);
      setSuccessMessage(response.message);
      
      // Clear files after successful upload
      setBulkFiles([]);
      
      setTimeout(() => {
        setSuccess(false);
        setBulkResults([]);
        onSuccess();
        handleClose();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload candidates');
    } finally {
      setBulkUploading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: '',
      skills: '',
      experience: '',
      education: '',
      projects: '',
    });
    setPdfFile(null);
    setProfileUrl('');
    setUrlName('');
    setBulkFiles([]);
    setBulkResults([]);
    setBulkProgress({ completed: 0, total: 0, current: '' });
    setError(null);
    setSuccess(false);
    setSuccessMessage('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-card border-border backdrop-blur-sm">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-foreground">Upload Candidate Profile</h3>
            <button
              onClick={handleClose}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Mode Selection */}
          <div className="flex space-x-1 mb-6 bg-muted p-1 rounded-lg">
            <button
              onClick={() => setMode('manual')}
              className={`px-4 py-3 font-medium transition-colors flex items-center gap-2 ${
                mode === 'manual'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <User className="h-4 w-4" />
              Manual Entry
            </button>
            <button
              onClick={() => setMode('pdf')}
              className={`px-4 py-3 font-medium transition-colors flex items-center gap-2 ${
                mode === 'pdf'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <FileText className="h-4 w-4" />
              PDF Upload
            </button>
            <button
              onClick={() => setMode('url')}
              className={`px-4 py-3 font-medium transition-colors flex items-center gap-2 ${
                mode === 'url'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <LinkIcon className="h-4 w-4" />
              Profile URL
            </button>
            <button
              onClick={() => setMode('bulk')}
              className={`px-4 py-3 font-medium transition-colors flex items-center gap-2 ${
                mode === 'bulk'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Files className="h-4 w-4" />
              Bulk Upload
            </button>
          </div>

          {/* Manual Entry Form */}
          {mode === 'manual' && (
            <form onSubmit={handleManualSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring bg-background text-foreground placeholder-muted-foreground"
                    placeholder="Enter candidate's full name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Skills *
                  </label>
                  <input
                    type="text"
                    value={formData.skills}
                    onChange={(e) => setFormData(prev => ({ ...prev, skills: e.target.value }))}
                    className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring bg-background text-foreground placeholder-muted-foreground"
                    placeholder="Python, React, Node.js (comma separated)"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Experience *
                  </label>
                  <input
                    type="text"
                    value={formData.experience}
                    onChange={(e) => setFormData(prev => ({ ...prev, experience: e.target.value }))}
                    className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring bg-background text-foreground placeholder-muted-foreground"
                    placeholder="3 years of software development"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Education *
                  </label>
                  <input
                    type="text"
                    value={formData.education}
                    onChange={(e) => setFormData(prev => ({ ...prev, education: e.target.value }))}
                    className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring bg-background text-foreground placeholder-muted-foreground"
                    placeholder="Bachelor's in Computer Science"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Projects
                </label>
                <textarea
                  value={formData.projects}
                  onChange={(e) => setFormData(prev => ({ ...prev, projects: e.target.value }))}
                  rows={4}
                  className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring bg-background text-foreground placeholder-muted-foreground"
                  placeholder="List key projects (one per line)"
                />
              </div>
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
                  {loading ? 'Uploading...' : 'Upload Candidate'}
                </button>
              </div>
            </form>
          )}

          {/* PDF Upload Form */}
          {mode === 'pdf' && (
            <form onSubmit={handlePdfUpload} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Select PDF File *
                </label>
                <input
                  id="pdf-upload-modal"
                  type="file"
                  accept=".pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    setPdfFile(file || null);
                  }}
                  className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring bg-background text-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                  required
                />
              </div>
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
                  disabled={loading || !pdfFile}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Processing...' : 'Upload PDF'}
                </button>
              </div>
            </form>
          )}

          {/* URL Scraping Form */}
          {mode === 'url' && (
            <form onSubmit={handleUrlScrape} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Profile URL *
                </label>
                <input
                  type="url"
                  value={profileUrl}
                  onChange={(e) => setProfileUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring bg-background text-foreground placeholder-muted-foreground"
                  placeholder="https://linkedin.com/in/username"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Candidate Name
                </label>
                <input
                  type="text"
                  value={urlName}
                  onChange={(e) => setUrlName(e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring bg-background text-foreground placeholder-muted-foreground"
                  placeholder="Enter candidate name (optional)"
                />
              </div>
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
                  {loading ? 'Scraping...' : 'Scrape Profile'}
                </button>
              </div>
            </form>
          )}

          {/* Bulk Upload Form */}
          {mode === 'bulk' && (
            <form onSubmit={handleBulkUpload} className="space-y-6">
              <div className="bg-background/95 border border-border rounded-lg p-6 space-y-6">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Upload Multiple Documents *
                  </label>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx"
                    onChange={handleBulkFileChange}
                    className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring bg-background text-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Select multiple PDF, DOC, or DOCX files. Each file will be processed to extract candidate profiles.
                  </p>
                </div>

                {/* Selected Files */}
                {bulkFiles.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Selected Files ({bulkFiles.length})
                    </label>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {bulkFiles.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-muted rounded-md">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{file.name}</span>
                            <span className="text-xs text-muted-foreground">
                              ({(file.size / 1024).toFixed(1)} KB)
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeBulkFile(index)}
                            className="text-destructive hover:text-destructive/80"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Progress Indicator */}
                {bulkUploading && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Processing files...</span>
                      <span>{bulkProgress.completed} / {bulkProgress.total}</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(bulkProgress.completed / bulkProgress.total) * 100}%` }}
                      ></div>
                    </div>
                    {bulkProgress.current && (
                      <p className="text-sm text-muted-foreground">
                        Currently processing: {bulkProgress.current}
                      </p>
                    )}
                  </div>
                )}

                {/* Results */}
                {bulkResults.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Upload Results</h3>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {bulkResults.map((result, index) => (
                        <div key={index} className={`p-3 rounded-md border ${
                          result.success 
                            ? 'bg-green-50 border-green-200 text-green-800' 
                            : 'bg-red-50 border-red-200 text-red-800'
                        }`}>
                          <div className="flex items-center gap-2">
                            {result.success ? (
                              <CheckCircle className="h-4 w-4" />
                            ) : (
                              <AlertCircle className="h-4 w-4" />
                            )}
                            <span className="font-medium">{result.file}</span>
                          </div>
                          {result.success && result.candidate && (
                            <div className="mt-2 text-sm">
                              <p><strong>Name:</strong> {result.candidate.name}</p>
                              <p><strong>Skills:</strong> {result.candidate.skills?.join(', ')}</p>
                              <p><strong>Experience:</strong> {result.candidate.experience}</p>
                            </div>
                          )}
                          {!result.success && result.error && (
                            <p className="mt-1 text-sm">{result.error}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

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
                  disabled={bulkUploading || bulkFiles.length === 0}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {bulkUploading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing {bulkProgress.completed}/{bulkProgress.total}...
                    </>
                  ) : (
                    <>
                      <Files className="mr-2 h-4 w-4" />
                      Upload {bulkFiles.length} Files
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Success/Error Messages */}
          {success && (
            <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded">
              <div className="flex items-center">
                <CheckCircle className="w-5 h-5 mr-2" />
                {successMessage}
              </div>
            </div>
          )}

          {error && (
            <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded">
              <div className="flex items-center">
                <AlertCircle className="w-5 h-5 mr-2" />
                {error}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
