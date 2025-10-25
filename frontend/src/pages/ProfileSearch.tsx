import { useState, useEffect } from 'react';
import { Search, Loader2, ExternalLink, MapPin, Briefcase, GraduationCap, Star, Users } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { 
  getAvailablePortals, 
  searchProfiles, 
  addProfileToCandidates,
  type ProfileResult,
  type ProfileSearchRequest
} from '../services/api';

interface PortalDisplay {
  id: string;
  name: string;
  logo: string;
  description: string;
  isActive: boolean;
}

const PORTAL_LOGOS: Record<string, string> = {
  'bullhorn': '🐂',
  'glassdoor': '🏢',
  'monster': '👹',
  'pearchai': '🔍',
  'clado': '🎯'
};

export function ProfileSearch() {
  const [jobDescription, setJobDescription] = useState('');
  const [selectedPortals, setSelectedPortals] = useState<string[]>(['pearchai']);
  const [searchResults, setSearchResults] = useState<ProfileResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchCompleted, setSearchCompleted] = useState(false);
  const [availablePortals, setAvailablePortals] = useState<PortalDisplay[]>([]);
  const [loadingPortals, setLoadingPortals] = useState(false);
  const [addingCandidates, setAddingCandidates] = useState<Set<string>>(new Set());

  // Load available portals on component mount
  useEffect(() => {
    loadAvailablePortals();
  }, []);

  const loadAvailablePortals = async () => {
    setLoadingPortals(true);
    try {
      const portals = await getAvailablePortals();
      const portalDisplays: PortalDisplay[] = portals.map(portal => ({
        id: portal.id,
        name: portal.name,
        logo: PORTAL_LOGOS[portal.id] || '🔗',
        description: portal.description,
        isActive: portal.is_available
      }));
      setAvailablePortals(portalDisplays);
    } catch (error) {
      console.error('Failed to load portals:', error);
      setSearchError('Failed to load available portals');
    } finally {
      setLoadingPortals(false);
    }
  };

  const handlePortalToggle = (portalId: string) => {
    setSelectedPortals(prev => 
      prev.includes(portalId) 
        ? prev.filter(id => id !== portalId)
        : [...prev, portalId]
    );
  };

  const handleSearch = async () => {
    if (!jobDescription.trim() || selectedPortals.length === 0) {
      setSearchError('Please enter a job description and select at least one portal');
      return;
    }

    setIsSearching(true);
    setSearchError(null);
    setSearchResults([]);
    setSearchCompleted(false);

    try {
      const searchRequest: ProfileSearchRequest = {
        job_description: jobDescription,
        portal_ids: selectedPortals,
        filters: {}
      };

      const response = await searchProfiles(searchRequest);
      setSearchResults(response.profiles);
      setSearchCompleted(true);
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : 'Failed to search profiles. Please try again.');
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddToCandidates = async (profile: ProfileResult) => {
    setAddingCandidates(prev => new Set(prev).add(profile.id));
    try {
      const result = await addProfileToCandidates(profile);
      // Show success message
      console.log('Profile added to candidates successfully:', result);
      // You could add a toast notification here
      alert(`Successfully added ${profile.name} to candidates! Total candidates: ${result.total_candidates}`);
    } catch (error) {
      console.error('Failed to add profile to candidates:', error);
      setSearchError(`Failed to add profile to candidates: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setAddingCandidates(prev => {
        const newSet = new Set(prev);
        newSet.delete(profile.id);
        return newSet;
      });
    }
  };

  const getPortalName = (portalId: string) => {
    return availablePortals.find(p => p.id === portalId)?.name || portalId;
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-50';
    if (score >= 80) return 'text-blue-600 bg-blue-50';
    if (score >= 70) return 'text-yellow-600 bg-yellow-50';
    return 'text-orange-600 bg-orange-50';
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Profile Search</h1>
          <p className="text-muted-foreground">
            Search for candidates across multiple recruitment portals using AI-powered matching
          </p>
        </div>

        {!searchCompleted ? (
          <div className="space-y-6">
            {/* Job Description Input */}
            <div className="bg-card rounded-lg border border-border p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Job Description</h3>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Enter the job description to search for matching candidates..."
                className="w-full h-32 p-4 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              />
              <div className="flex items-center justify-between mt-2">
                <p className="text-sm text-muted-foreground">
                  {jobDescription.length} characters
                </p>
                {jobDescription.length >= 50 && (
                  <span className="text-sm text-green-500 font-medium">✓ Ready</span>
                )}
              </div>
            </div>

            {/* Portal Selection */}
            <div className="bg-card rounded-lg border border-border p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Select Recruitment Portals</h3>
              {loadingPortals ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-primary mr-2" />
                  <span className="text-muted-foreground">Loading available portals...</span>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {availablePortals.map((portal) => (
                      <div
                        key={portal.id}
                        onClick={() => portal.isActive && handlePortalToggle(portal.id)}
                        className={`p-4 rounded-lg border cursor-pointer transition-all ${
                          !portal.isActive
                            ? 'bg-muted/50 border-border opacity-50 cursor-not-allowed'
                            : selectedPortals.includes(portal.id)
                            ? 'bg-primary/10 border-primary ring-2 ring-primary'
                            : 'bg-muted hover:bg-accent border-border'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="text-2xl">{portal.logo}</div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-foreground">{portal.name}</h4>
                            <p className="text-sm text-muted-foreground">{portal.description}</p>
                            {!portal.isActive && (
                              <p className="text-xs text-destructive mt-1">API not configured</p>
                            )}
                          </div>
                          {portal.isActive && selectedPortals.includes(portal.id) && (
                            <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                              <div className="w-2 h-2 bg-white rounded-full"></div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4">
                    <p className="text-sm text-muted-foreground">
                      Selected {selectedPortals.length} portal{selectedPortals.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Search Button */}
            <div className="flex justify-center">
              <Button
                onClick={handleSearch}
                disabled={!jobDescription.trim() || selectedPortals.length === 0 || isSearching}
                className="px-8 py-3 text-lg"
                size="lg"
              >
                {isSearching ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Searching Portals...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5 mr-2" />
                    Search Profiles
                  </>
                )}
              </Button>
            </div>

            {searchError && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <div className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5">⚠️</div>
                  <p className="text-destructive text-sm">{searchError}</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Search Results */
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">
                Search Results ({searchResults.length} profiles found)
              </h3>
              <Button
                onClick={() => {
                  setSearchResults([]);
                  setSearchCompleted(false);
                  setSearchError(null);
                }}
                variant="outline"
              >
                New Search
              </Button>
            </div>

            <div className="space-y-4">
              {searchResults.map((profile) => (
                <div key={profile.id} className="bg-card rounded-lg border border-border p-6">
                  <div className="flex items-start gap-4">
                    {/* Profile Image */}
                    <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center flex-shrink-0">
                      {profile.profile_image ? (
                        <img 
                          src={profile.profile_image} 
                          alt={profile.name}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      ) : (
                        <Users className="w-8 h-8 text-muted-foreground" />
                      )}
                    </div>

                    {/* Profile Details */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="text-lg font-semibold text-foreground">{profile.name}</h4>
                          <p className="text-foreground font-medium">{profile.title}</p>
                          <p className="text-muted-foreground text-sm">{profile.company}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge 
                            className={`px-3 py-1 ${getMatchScoreColor(profile.match_score)}`}
                          >
                            {profile.match_score}% Match
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {getPortalName(profile.portal)}
                          </Badge>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          {profile.location}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Briefcase className="w-4 h-4" />
                          {profile.experience}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <GraduationCap className="w-4 h-4" />
                          {profile.education}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Star className="w-4 h-4" />
                          {profile.last_active}
                        </div>
                      </div>

                      <div className="mb-4">
                        <p className="text-sm text-foreground mb-2">{profile.summary}</p>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-4">
                        {profile.skills.slice(0, 6).map((skill) => (
                          <Badge key={skill} variant="secondary" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                        {profile.skills.length > 6 && (
                          <Badge variant="outline" className="text-xs">
                            +{profile.skills.length - 6} more
                          </Badge>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <Button
                          onClick={() => window.open(profile.profile_url, '_blank')}
                          className="gap-2"
                        >
                          <ExternalLink className="w-4 h-4" />
                          View Profile
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => handleAddToCandidates(profile)}
                          disabled={addingCandidates.has(profile.id)}
                        >
                          {addingCandidates.has(profile.id) ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Adding...
                            </>
                          ) : (
                            'Add to Candidates'
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
