import { useState, useEffect, useRef } from 'react';
import { Send, Loader2, User, Bot, Users, Sparkles, Search, List, X, Eye } from 'lucide-react';
import { 
  sendChatMessage, 
  searchCandidateProfiles, 
  listAllProfiles, 
  getProfileDetails,
  type ChatMessage, 
  type CandidateReference,
  type ProfileSearchResult,
  type ProfileListItem,
  type ProfileDetails
} from '../services/api';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

interface Message extends ChatMessage {
  id: string;
  timestamp: Date;
  relevantCandidates?: CandidateReference[];
  isCandidateSearch?: boolean;
}

export function ChatWithProfiles() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  // Profile search and listing states
  const [showProfileList, setShowProfileList] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ProfileSearchResult[]>([]);
  const [allProfiles, setAllProfiles] = useState<ProfileListItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<ProfileDetails | null>(null);
  const [showProfileDetails, setShowProfileDetails] = useState(false);
  const [minSimilarity, setMinSimilarity] = useState(0.0);
  const [currentPage] = useState(0);
  const [totalProfiles, setTotalProfiles] = useState(0);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Add welcome message on mount
  useEffect(() => {
    if (messages.length === 0) {
      const welcomeMessage: Message = {
        id: 'welcome',
        role: 'assistant',
        content: `# 👋 Welcome to Chat with Profiles!

I'm your AI assistant for recruitment and candidate management. I can help you with:

## 🔍 **Candidate Search & Analysis**
- Find candidates with specific skills or experience
- Compare multiple candidates side by side
- Get detailed information about any candidate
- Analyze skill gaps and experience levels

## 💡 **General Recruitment Support**
- Answer questions about recruitment processes
- Explain technical concepts and frameworks
- Provide interview tips and best practices
- General conversation and guidance

## 🚀 **Try These Examples:**

### **Candidate Search:**
- \`Find candidates with Python and React experience\`
- \`Who has the most experience in machine learning?\`
- \`Compare John Doe and Jane Smith\`
- \`Show me frontend developers with 5+ years\`

### **General Questions:**
- \`What is React and why is it popular?\`
- \`How should I conduct a technical interview?\`
- \`What are the best practices for candidate screening?\`
- \`Explain the difference between frontend and backend development\`

**Pro Tip:** I'll show relevant candidate profiles only when you ask about finding or comparing candidates! 🎯`,
        timestamp: new Date(),
      };
      setMessages([welcomeMessage]);
    }
  }, []);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: inputValue.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setError(null);

    try {
      // Prepare chat history (exclude welcome message and relevant candidates)
      const chatHistory: ChatMessage[] = messages
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      // Send message to API
      const response = await sendChatMessage(userMessage.content, chatHistory, 5);

      // Add assistant response
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
        relevantCandidates: response.relevant_candidates,
        isCandidateSearch: response.is_candidate_search,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      setError(errorMessage);
      
      // Add error message
      const errorMsg: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: `I apologize, but I encountered an error: ${errorMessage}. Please try again.`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Profile search and listing functions
  const handleSearchProfiles = async () => {
    if (isSearching) return;
    
    setIsSearching(true);
    setError(null);
    
    try {
      const response = await searchCandidateProfiles(searchQuery, 20, minSimilarity);
      setSearchResults(response.profiles);
      setTotalProfiles(response.total_count);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to search profiles';
      setError(errorMessage);
    } finally {
      setIsSearching(false);
    }
  };

  const handleListAllProfiles = async () => {
    if (isSearching) return;
    
    setIsSearching(true);
    setError(null);
    
    try {
      const response = await listAllProfiles(50, currentPage * 50);
      setAllProfiles(response.profiles);
      setTotalProfiles(response.total_count);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to list profiles';
      setError(errorMessage);
    } finally {
      setIsSearching(false);
    }
  };

  const handleViewProfile = async (profileId: string) => {
    try {
      const profile = await getProfileDetails(profileId);
      setSelectedProfile(profile);
      setShowProfileDetails(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load profile details';
      setError(errorMessage);
    }
  };

  const handleSearchKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearchProfiles();
    }
  };

  const formatTimestamp = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Chat with Profiles</h1>
              <p className="text-sm text-muted-foreground">
                Ask questions about candidates and get AI-powered insights
              </p>
            </div>
          </div>
          
          {/* Profile Actions */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowProfileList(!showProfileList)}
              className="flex items-center gap-2"
            >
              <List className="w-4 h-4" />
              {showProfileList ? 'Hide Profiles' : 'Show Profiles'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleListAllProfiles}
              disabled={isSearching}
              className="flex items-center gap-2"
            >
              <Search className="w-4 h-4" />
              List All
            </Button>
          </div>
        </div>
      </div>

      {/* Profile Search and List Panel */}
      {showProfileList && (
        <div className="bg-accent border-b border-border px-8 py-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-4">
              <div className="flex-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={handleSearchKeyPress}
                  placeholder="Search profiles by skills, experience, or keywords..."
                  className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-sm text-muted-foreground">Min Similarity:</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={minSimilarity}
                  onChange={(e) => setMinSimilarity(parseFloat(e.target.value))}
                  className="w-20"
                />
                <span className="text-sm text-foreground">{Math.round(minSimilarity * 100)}%</span>
              </div>
              <Button
                onClick={handleSearchProfiles}
                disabled={isSearching}
                className="flex items-center gap-2"
              >
                {isSearching ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                Search
              </Button>
            </div>
            
            {/* Search Results */}
            {searchResults.length > 0 && (
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Search Results ({searchResults.length} found)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {searchResults.map((profile) => (
                    <div
                      key={profile.id}
                      className="bg-card border border-border rounded-lg p-3 hover:bg-accent transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="font-semibold text-foreground">{profile.name}</div>
                          <div className="text-xs text-muted-foreground mb-2">{profile.experience}</div>
                          <div className="flex flex-wrap gap-1 mb-2">
                            {profile.skills.slice(0, 3).map((skill) => (
                              <Badge key={skill} variant="secondary" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                            {profile.skills.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{profile.skills.length - 3}
                              </Badge>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground line-clamp-2">
                            {profile.profile_summary}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <div className="text-xs text-muted-foreground">Match</div>
                          <div className="text-sm font-bold text-primary">
                            {Math.round(profile.similarity_score * 100)}%
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewProfile(profile.id)}
                            className="text-xs"
                          >
                            <Eye className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* All Profiles List */}
            {allProfiles.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  All Profiles ({totalProfiles} total)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {allProfiles.map((profile) => (
                    <div
                      key={profile.id}
                      className="bg-card border border-border rounded-lg p-3 hover:bg-accent transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="font-semibold text-foreground">{profile.name}</div>
                          <div className="text-xs text-muted-foreground mb-2">{profile.experience}</div>
                          <div className="flex flex-wrap gap-1 mb-2">
                            {profile.skills.slice(0, 3).map((skill) => (
                              <Badge key={skill} variant="secondary" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                            {profile.skills.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{profile.skills.length - 3}
                              </Badge>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground line-clamp-2">
                            {profile.profile_summary}
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewProfile(profile.id)}
                          className="text-xs"
                        >
                          <Eye className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto px-8 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-4 ${
                message.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {message.role === 'assistant' && (
                <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
              )}

              <div
                className={`flex flex-col max-w-[70%] ${
                  message.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`rounded-2xl px-4 py-3 ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-card border border-border text-foreground'
                  }`}
                >
                  {message.role === 'user' ? (
                    <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                  ) : (
                    <MarkdownRenderer content={message.content} />
                  )}
                </div>

                {/* Relevant Candidates - Only show for candidate search queries */}
                {message.isCandidateSearch && message.relevantCandidates && message.relevantCandidates.length > 0 && (
                  <div className="mt-3 w-full">
                    <div className="bg-accent border border-border rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Users className="w-4 h-4 text-primary" />
                        <span className="text-sm font-semibold text-foreground">
                          Relevant Candidates
                        </span>
                      </div>
                      <div className="space-y-2">
                        {message.relevantCandidates.map((candidate) => (
                          <div
                            key={candidate.id}
                            className="bg-card rounded-lg p-3 border border-border"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1">
                                <div className="font-semibold text-foreground">
                                  {candidate.name}
                                </div>
                                <div className="text-xs text-muted-foreground mt-1">
                                  {candidate.experience}
                                </div>
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {candidate.skills.slice(0, 4).map((skill) => (
                                    <Badge
                                      key={skill}
                                      variant="secondary"
                                      className="text-xs"
                                    >
                                      {skill}
                                    </Badge>
                                  ))}
                                  {candidate.skills.length > 4 && (
                                    <Badge variant="outline" className="text-xs">
                                      +{candidate.skills.length - 4}
                                    </Badge>
                                  )}
                                </div>
                              </div>
                              <div className="flex-shrink-0">
                                <div className="text-xs text-muted-foreground">Match</div>
                                <div className="text-sm font-bold text-primary">
                                  {Math.round(candidate.similarity_score * 100)}%
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <span className="text-xs text-muted-foreground mt-1 px-2">
                  {formatTimestamp(message.timestamp)}
                </span>
              </div>

              {message.role === 'user' && (
                <div className="flex-shrink-0 w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-secondary-foreground" />
                </div>
              )}
            </div>
          ))}

          {/* Loading indicator */}
          {isLoading && (
            <div className="flex gap-4 justify-start">
              <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="bg-card border border-border rounded-2xl px-4 py-3">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  <span className="text-muted-foreground">Thinking...</span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-card border-t border-border px-8 py-4">
        <div className="max-w-4xl mx-auto">
          {error && (
            <div className="mb-3 bg-destructive/10 border border-destructive/20 rounded-lg p-3">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <div className="flex gap-3">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about candidates... (e.g., 'Find Python developers')"
              className="flex-1 px-4 py-3 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
              disabled={isLoading}
            />
            <Button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isLoading}
              className="px-6"
              size="lg"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Send className="w-5 h-5 mr-2" />
                  Send
                </>
              )}
            </Button>
          </div>

          <div className="mt-2 text-xs text-muted-foreground text-center">
            💡 Tip: Ask specific questions for better results. Try "Find candidates with 5+ years
            in React"
          </div>
        </div>
      </div>

      {/* Profile Details Modal */}
      {showProfileDetails && selectedProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-4xl max-h-[90vh] bg-card rounded-lg shadow-2xl flex flex-col border-2 border-border">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Profile Details</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedProfile.name}
                </p>
              </div>
              <button
                onClick={() => setShowProfileDetails(false)}
                className="p-2 hover:bg-accent rounded-lg transition-colors"
                aria-label="Close"
              >
                <X className="w-6 h-6 text-muted-foreground" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-3">Basic Information</h3>
                    <div className="space-y-2">
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Name:</span>
                        <span className="ml-2 text-foreground">{selectedProfile.name}</span>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Experience:</span>
                        <span className="ml-2 text-foreground">{selectedProfile.experience}</span>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Education:</span>
                        <span className="ml-2 text-foreground">{selectedProfile.education}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-3">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedProfile.skills.map((skill) => (
                        <Badge key={skill} variant="secondary">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Full Profile */}
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Full Profile</h3>
                  <div className="bg-accent border border-border rounded-lg p-4">
                    <p className="text-foreground whitespace-pre-wrap leading-relaxed">
                      {selectedProfile.full_profile}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-border p-6 bg-accent">
              <div className="flex justify-end gap-3">
                <Button
                  onClick={() => setShowProfileDetails(false)}
                  className="px-6 py-2 border border-border text-foreground rounded-lg hover:bg-background transition-colors font-medium"
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

