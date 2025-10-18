import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Textarea } from '../components/ui/textarea';
import { Upload, Loader2, AlertCircle, Search, Edit, Trash2, X, CheckCircle } from 'lucide-react';
import { getAllCandidates, updateCandidate, deleteCandidate } from '../services/api';

interface Candidate {
  id: string;
  name: string;
  skills: string[];
  experience: string;
  education: string;
  projects: string[];
}

export function CandidatesList() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    skills: '',
    experience: '',
    education: '',
    projects: '',
  });

  useEffect(() => {
    loadCandidates();
  }, []);

  const loadCandidates = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllCandidates();
      setCandidates(data.candidates || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load candidates');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (candidate: Candidate) => {
    setEditingCandidate(candidate);
    setEditFormData({
      name: candidate.name,
      skills: candidate.skills.join(', '),
      experience: candidate.experience,
      education: candidate.education,
      projects: candidate.projects.join('\n'),
    });
  };

  const handleSaveEdit = async () => {
    if (!editingCandidate) return;

    setActionLoading(true);
    setError(null);

    try {
      await updateCandidate(editingCandidate.id, {
        name: editFormData.name,
        skills: editFormData.skills.split(',').map(s => s.trim()).filter(Boolean),
        experience: editFormData.experience,
        education: editFormData.education,
        projects: editFormData.projects.split('\n').map(p => p.trim()).filter(Boolean),
      });

      setSuccess('Candidate updated successfully!');
      setEditingCandidate(null);
      await loadCandidates();

      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update candidate');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setActionLoading(true);
    setError(null);

    try {
      await deleteCandidate(id);
      setSuccess('Candidate deleted successfully!');
      setDeleteConfirmId(null);
      await loadCandidates();

      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete candidate');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredCandidates = candidates.filter(candidate => {
    const searchLower = searchTerm.toLowerCase();
    return (
      candidate.name.toLowerCase().includes(searchLower) ||
      candidate.skills.some(skill => skill.toLowerCase().includes(searchLower)) ||
      candidate.experience.toLowerCase().includes(searchLower) ||
      candidate.education.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Candidates</h1>
          <p className="text-muted-foreground mt-2">
            Manage and view all candidate profiles in the database
          </p>
        </div>
        <Link to="/upload">
          <Button className="flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Upload Candidate
          </Button>
        </Link>
      </div>

      {/* Success Message */}
      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-800">
          <CheckCircle className="h-5 w-5" />
          <span>{success}</span>
        </div>
      )}

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, skills, experience, or education..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-input rounded-md bg-background"
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-sm text-muted-foreground">Total Candidates</p>
          <p className="text-2xl font-bold mt-1">{candidates.length}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-sm text-muted-foreground">Filtered Results</p>
          <p className="text-2xl font-bold mt-1">{filteredCandidates.length}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-sm text-muted-foreground">Unique Skills</p>
          <p className="text-2xl font-bold mt-1">
            {new Set(candidates.flatMap(c => c.skills)).size}
          </p>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Loading candidates...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-800 mb-6">
          <AlertCircle className="h-5 w-5" />
          <span>{error}</span>
        </div>
      )}

      {/* Candidates Table */}
      {!loading && !error && (
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          {filteredCandidates.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-muted-foreground">
                {searchTerm ? 'No candidates match your search.' : 'No candidates found.'}
              </p>
              {!searchTerm && (
                <Link to="/upload">
                  <Button className="mt-4">
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Your First Candidate
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Skills</TableHead>
                  <TableHead>Experience</TableHead>
                  <TableHead>Education</TableHead>
                  <TableHead>Projects</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCandidates.map((candidate) => (
                  <TableRow key={candidate.id}>
                    <TableCell>
                      <button
                        onClick={() => handleEdit(candidate)}
                        className="font-medium hover:text-primary cursor-pointer text-left"
                      >
                        {candidate.name}
                      </button>
                      <div className="text-xs text-muted-foreground">{candidate.id}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1 max-w-md">
                        {candidate.skills.slice(0, 4).map((skill) => (
                          <Badge key={skill} variant="secondary" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                        {candidate.skills.length > 4 && (
                          <Badge variant="outline" className="text-xs">
                            +{candidate.skills.length - 4}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{candidate.experience}</TableCell>
                    <TableCell>
                      <div className="max-w-xs truncate" title={candidate.education}>
                        {candidate.education}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-muted-foreground">
                        {candidate.projects.length} project{candidate.projects.length !== 1 ? 's' : ''}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(candidate)}
                          className="hover:bg-blue-50"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteConfirmId(candidate.id)}
                          className="hover:bg-red-50 text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      )}

      {/* Pagination Info */}
      {!loading && !error && filteredCandidates.length > 0 && (
        <div className="mt-4 text-sm text-muted-foreground text-center">
          Showing {filteredCandidates.length} of {candidates.length} candidate{candidates.length !== 1 ? 's' : ''}
        </div>
      )}

      {/* Edit Modal */}
      {editingCandidate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Edit Candidate Profile</h2>
                <button
                  onClick={() => setEditingCandidate(null)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-input rounded-md"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Skills <span className="text-red-500">*</span>
                  </label>
                  <Textarea
                    value={editFormData.skills}
                    onChange={(e) => setEditFormData({ ...editFormData, skills: e.target.value })}
                    placeholder="Comma-separated skills (e.g., Python, React, AWS)"
                    className="min-h-[100px]"
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">Separate skills with commas</p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Years of Experience <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editFormData.experience}
                    onChange={(e) => setEditFormData({ ...editFormData, experience: e.target.value })}
                    className="w-full px-3 py-2 border border-input rounded-md"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Education <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editFormData.education}
                    onChange={(e) => setEditFormData({ ...editFormData, education: e.target.value })}
                    className="w-full px-3 py-2 border border-input rounded-md"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Key Projects
                  </label>
                  <Textarea
                    value={editFormData.projects}
                    onChange={(e) => setEditFormData({ ...editFormData, projects: e.target.value })}
                    placeholder="One project per line"
                    className="min-h-[150px]"
                  />
                  <p className="text-xs text-muted-foreground mt-1">One project per line</p>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <Button
                  onClick={handleSaveEdit}
                  disabled={actionLoading}
                  className="flex-1"
                >
                  {actionLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setEditingCandidate(null)}
                  disabled={actionLoading}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Confirm Delete</h2>
            <p className="text-muted-foreground mb-6">
              Are you sure you want to delete this candidate? This action cannot be undone and will also delete any associated files.
            </p>
            <div className="flex gap-3">
              <Button
                variant="destructive"
                onClick={() => handleDelete(deleteConfirmId)}
                disabled={actionLoading}
                className="flex-1"
              >
                {actionLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  'Delete'
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => setDeleteConfirmId(null)}
                disabled={actionLoading}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
