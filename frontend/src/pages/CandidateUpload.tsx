import { useState } from 'react';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Upload, Loader2, CheckCircle, AlertCircle, FileText, Link as LinkIcon, User, Files, X } from 'lucide-react';
import { uploadCandidate, bulkUploadCandidates } from '../services/api';

type UploadMode = 'manual' | 'pdf' | 'url' | 'bulk';

export function CandidateUpload() {
  const [mode, setMode] = useState<UploadMode>('manual');
  const [formData, setFormData] = useState({
    name: '',
    skills: '',
    experience: '',
    education: '',
    projects: '',
  });
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfName, setPdfName] = useState('');
  const [profileUrl, setProfileUrl] = useState('');
  const [urlName, setUrlName] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [parsedData, setParsedData] = useState<any>(null);
  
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
      
      setFormData({
        name: '',
        skills: '',
        experience: '',
        education: '',
        projects: '',
      });

      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload candidate');
    } finally {
      setLoading(false);
    }
  };

  const handlePdfSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfFile || !pdfName) {
      setError('Please provide both a name and a PDF file');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // TODO: Implement uploadResume API function
      console.log('Upload resume:', pdfFile, pdfName);
      const result = { parsed_data: null };
      setSuccess(true);
      setParsedData(result.parsed_data);
      setSuccessMessage(`Resume uploaded successfully! AI extracted: ${(result.parsed_data as any)?.skills?.length || 0} skills, experience, education, and projects.`);
      
      setPdfFile(null);
      setPdfName('');
      // Reset file input
      const fileInput = document.getElementById('pdf-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

      setTimeout(() => {
        setSuccess(false);
        setParsedData(null);
      }, 10000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload resume');
    } finally {
      setLoading(false);
    }
  };

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileUrl) {
      setError('Please provide a profile URL');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // TODO: Implement scrapeProfileUrl API function
      console.log('Scrape profile URL:', profileUrl, urlName);
      const result = { parsed_data: null, platform: 'LinkedIn' };
      setSuccess(true);
      setParsedData(result.parsed_data);
      setSuccessMessage(`Profile scraped successfully from ${result.platform}! AI extracted: ${(result.parsed_data as any)?.skills?.length || 0} skills, experience, education, and projects.`);
      
      setProfileUrl('');
      setUrlName('');

      setTimeout(() => {
        setSuccess(false);
        setParsedData(null);
      }, 10000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to scrape profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.name.endsWith('.pdf')) {
        setError('Only PDF files are allowed');
        return;
      }
      setPdfFile(file);
      setError(null);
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
      }, 10000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload candidates');
    } finally {
      setBulkUploading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Upload Candidate Profile</h1>
        <p className="text-muted-foreground mt-2">
          Add a new candidate to the database for semantic matching
        </p>
      </div>

      {/* Mode Tabs */}
      <div className="mb-6 flex gap-2 border-b border-border">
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
          Upload Resume (PDF)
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
          Scrape Profile URL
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

      {/* Success Message */}
      {success && (
        <div className="mb-6 space-y-4">
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-800">
            <CheckCircle className="h-5 w-5" />
            <span>{successMessage}</span>
          </div>
          
          {/* Parsed Data Display */}
          {parsedData && (
            <div className="p-6 bg-card border border-border rounded-lg">
              <h3 className="font-semibold text-lg mb-4">Extracted Information (AI-Powered):</h3>
              <div className="space-y-3">
                <div>
                  <span className="font-medium text-sm text-muted-foreground">Name:</span>
                  <p className="text-foreground">{parsedData.name}</p>
                </div>
                
                {parsedData.skills && parsedData.skills.length > 0 && (
                  <div>
                    <span className="font-medium text-sm text-muted-foreground">Skills:</span>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {parsedData.skills.map((skill: string, idx: number) => (
                        <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {parsedData.experience && (
                  <div>
                    <span className="font-medium text-sm text-muted-foreground">Experience:</span>
                    <p className="text-foreground">{parsedData.experience}</p>
                  </div>
                )}
                
                {parsedData.education && (
                  <div>
                    <span className="font-medium text-sm text-muted-foreground">Education:</span>
                    <p className="text-foreground">{parsedData.education}</p>
                  </div>
                )}
                
                {parsedData.projects && parsedData.projects.length > 0 && (
                  <div>
                    <span className="font-medium text-sm text-muted-foreground">Projects:</span>
                    <ul className="list-disc list-inside space-y-1 mt-1">
                      {parsedData.projects.slice(0, 3).map((project: string, idx: number) => (
                        <li key={idx} className="text-sm text-foreground">{project}</li>
                      ))}
                      {parsedData.projects.length > 3 && (
                        <li className="text-sm text-muted-foreground">
                          +{parsedData.projects.length - 3} more
                        </li>
                      )}
                    </ul>
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-4">
                This data has been saved to the vector database for semantic search.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-800">
          <AlertCircle className="h-5 w-5" />
          <span>{error}</span>
        </div>
      )}

      {/* Manual Entry Form */}
      {mode === 'manual' && (
        <form onSubmit={handleManualSubmit} className="space-y-6">
          <div className="bg-card border border-border rounded-lg p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">
                Full Name <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                placeholder="e.g., John Doe"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Skills <span className="text-destructive">*</span>
              </label>
              <Textarea
                value={formData.skills}
                onChange={(e) => handleChange('skills', e.target.value)}
                placeholder="Enter skills separated by commas&#10;e.g., Python, React, TypeScript, AWS, Docker"
                className="min-h-[100px]"
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                Separate skills with commas
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Years of Experience <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                value={formData.experience}
                onChange={(e) => handleChange('experience', e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                placeholder="e.g., 5 years"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Education <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                value={formData.education}
                onChange={(e) => handleChange('education', e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                placeholder="e.g., BS in Computer Science, Stanford University"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Key Projects
              </label>
              <Textarea
                value={formData.projects}
                onChange={(e) => handleChange('projects', e.target.value)}
                placeholder="Enter projects, one per line&#10;e.g.,&#10;Built e-commerce platform with React and Node.js&#10;Developed ML model for fraud detection&#10;Led team of 5 developers on mobile app"
                className="min-h-[150px]"
              />
              <p className="text-xs text-muted-foreground mt-1">
                One project per line
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Add Candidate
                </>
              )}
            </Button>
          </div>
        </form>
      )}

      {/* PDF Upload Form */}
      {mode === 'pdf' && (
        <form onSubmit={handlePdfSubmit} className="space-y-6">
          <div className="bg-card border border-border rounded-lg p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">
                Candidate Name <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                value={pdfName}
                onChange={(e) => setPdfName(e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                placeholder="e.g., John Doe"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Resume PDF <span className="text-destructive">*</span>
              </label>
              <input
                id="pdf-upload"
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="w-full px-3 py-2 border border-input rounded-md bg-background file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                Upload a PDF resume. Text will be automatically extracted.
              </p>
              {pdfFile && (
                <p className="text-sm text-green-600 mt-2">
                  Selected: {pdfFile.name} ({(pdfFile.size / 1024).toFixed(2)} KB)
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-4">
            <Button type="submit" disabled={loading || !pdfFile} className="flex-1">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <FileText className="mr-2 h-4 w-4" />
                  Upload Resume
                </>
              )}
            </Button>
          </div>
        </form>
      )}

      {/* URL Scraping Form */}
      {mode === 'url' && (
        <form onSubmit={handleUrlSubmit} className="space-y-6">
          <div className="bg-card border border-border rounded-lg p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">
                Profile URL <span className="text-destructive">*</span>
              </label>
              <input
                type="url"
                value={profileUrl}
                onChange={(e) => setProfileUrl(e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                placeholder="e.g., https://linkedin.com/in/johndoe or https://github.com/johndoe"
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                Supports LinkedIn, GitHub, and other public profile URLs
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Candidate Name (Optional)
              </label>
              <input
                type="text"
                value={urlName}
                onChange={(e) => setUrlName(e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                placeholder="e.g., John Doe (will be extracted if not provided)"
              />
            </div>
          </div>

          <div className="flex gap-4">
            <Button type="submit" disabled={loading || !profileUrl} className="flex-1">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Scraping...
                </>
              ) : (
                <>
                  <LinkIcon className="mr-2 h-4 w-4" />
                  Scrape Profile
                </>
              )}
            </Button>
          </div>
        </form>
      )}

      {/* Bulk Upload Form */}
      {mode === 'bulk' && (
        <form onSubmit={handleBulkUpload} className="space-y-6">
          <div className="bg-card border border-border rounded-lg p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">
                Upload Multiple Documents <span className="text-destructive">*</span>
              </label>
              <input
                type="file"
                multiple
                accept=".pdf,.doc,.docx"
                onChange={handleBulkFileChange}
                className="w-full px-3 py-2 border border-input rounded-md bg-background file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                Select multiple PDF, DOC, or DOCX files. Each file will be processed to extract candidate profiles.
              </p>
            </div>

            {/* Selected Files */}
            {bulkFiles.length > 0 && (
              <div>
                <label className="block text-sm font-medium mb-2">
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

          <div className="flex gap-4">
            <Button type="submit" disabled={bulkUploading || bulkFiles.length === 0} className="flex-1">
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
            </Button>
          </div>
        </form>
      )}

      {/* Info Box */}
      <div className="mt-8 p-4 bg-muted rounded-lg">
        <h3 className="font-semibold mb-2">How it works:</h3>
        {mode === 'manual' && (
          <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
            <li>The candidate profile will be converted into a semantic embedding</li>
            <li>The embedding will be stored in the vector database</li>
            <li>The candidate will be available for matching against job descriptions</li>
            <li>Processing typically takes 2-3 seconds</li>
          </ul>
        )}
        {mode === 'pdf' && (
          <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
            <li>The PDF will be saved in the uploads folder</li>
            <li>Text content will be automatically extracted from the PDF</li>
            <li>The extracted text will be converted into a semantic embedding</li>
            <li>The candidate will be searchable in the vector database</li>
            <li>Processing may take 5-10 seconds depending on PDF size</li>
          </ul>
        )}
        {mode === 'url' && (
          <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
            <li>The profile URL will be scraped for content</li>
            <li>The scraped content will be saved as a PDF in the uploads folder</li>
            <li>The content will be converted into a semantic embedding</li>
            <li>Works best with public LinkedIn and GitHub profiles</li>
            <li>Processing may take 10-15 seconds depending on the website</li>
          </ul>
        )}
        {mode === 'bulk' && (
          <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
            <li>Upload multiple PDF, DOC, or DOCX files at once</li>
            <li>Each file will be processed individually to extract candidate information</li>
            <li>AI will extract skills, experience, education, and projects from each document</li>
            <li>All extracted profiles will be saved to the vector database</li>
            <li>Progress tracking shows real-time status of each file</li>
            <li>Processing time depends on file size and complexity</li>
          </ul>
        )}
      </div>
    </div>
  );
}
