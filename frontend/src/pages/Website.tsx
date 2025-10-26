import { Link } from 'react-router-dom';

export default function Website() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="w-full border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold">Botreload - Recruit Agent</Link>
          <div className="flex items-center gap-3">
            <Link to="/login" className="px-4 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90">Login</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="w-full bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-16 text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
            <span className="w-2 h-2 bg-primary rounded-full animate-pulse"></span>
            AI-Powered Recruitment Platform
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight mb-4 text-foreground">
            Botreload - Recruit Agent
          </h1>
          <p className="text-xl md:text-2xl font-semibold text-primary mb-6">
            Find. Assess. Hire. Smarter.
          </p>
          <p className="text-base md:text-lg text-muted-foreground max-w-3xl mx-auto mb-8">
            Botreload - Recruit Agent revolutionizes recruitment by combining AI-powered search, screening, and candidate assessment into one unified platform. Whether you're hiring at scale or for specialized roles, Botreload ensures you find the right talent faster and more accurately than ever before.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/login" className="px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5">Get Started</Link>
            <Link to="/app" className="px-6 py-3 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/90 text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5">Enter App</Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="w-full border-t border-border bg-gradient-to-r from-background via-primary/2 to-background">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-medium mb-4">
              <span className="w-1.5 h-1.5 bg-primary rounded-full"></span>
              Multi-Platform Search
            </div>
            <h2 className="text-2xl md:text-3xl font-bold mb-4">🔍 Intelligent Profile Discovery</h2>
            <p className="text-base text-muted-foreground max-w-2xl mx-auto mb-6">
              Search for top talent across multiple recruitment ecosystems — all from a single interface.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-card border border-border rounded-lg p-4 text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform duration-300">
                <span className="text-2xl">💼</span>
              </div>
              <h3 className="text-lg font-semibold mb-1">Professional Networks</h3>
              <p className="text-sm text-muted-foreground">LinkedIn, GitHub, and more</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-4 text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform duration-300">
                <span className="text-2xl">🧭</span>
              </div>
              <h3 className="text-lg font-semibold mb-1">Recruitment Portals</h3>
              <p className="text-sm text-muted-foreground">Naukri, Monster, Indeed, and more</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-4 text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform duration-300">
                <span className="text-2xl">☁️</span>
              </div>
              <h3 className="text-lg font-semibold mb-1">SaaS-based ATS Systems</h3>
              <p className="text-sm text-muted-foreground">Bullhorn, Lever, Greenhouse, etc.</p>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 border border-primary/20 rounded-lg p-4 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent"></div>
            <p className="text-center text-base text-foreground relative z-10">
              Our AI Search Agent understands job context, skills, and experience to deliver precise, ranked results that match your hiring goals.
            </p>
          </div>
        </div>
      </section>

      {/* Smart Features */}
      <section className="w-full border-t border-border bg-gradient-to-br from-secondary/5 via-background to-primary/5">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-card border border-border rounded-lg p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-500/10 to-transparent rounded-bl-full"></div>
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <span className="text-xl">🤝</span>
              </div>
              <h2 className="text-xl md:text-2xl font-bold mb-4">Smart Profile Matching</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Botreload automatically scans saved profiles in your system and identifies those most relevant to your open roles — even if the resumes don't contain exact keyword matches.
              </p>
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5"></div>
                  <p className="text-sm">Uses semantic understanding to interpret skills, experience, and career patterns.</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5"></div>
                  <p className="text-sm">Learns from your past successful hires to improve recommendations over time.</p>
                </div>
              </div>
            </div>
            
            <div className="bg-card border border-border rounded-lg p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-green-500/10 to-transparent rounded-bl-full"></div>
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <span className="text-xl">🎙️</span>
              </div>
              <h2 className="text-xl md:text-2xl font-bold mb-4">Automated Screening</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Let Botreload handle your first-round interviews with voice-enabled, AI-driven screening tailored to both the JD and candidate's background.
              </p>
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5"></div>
                  <p className="text-sm">Automatically converts voice to text for instant transcript generation.</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5"></div>
                  <p className="text-sm">Saves recruiters hours of manual screening while ensuring fair evaluation.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI Assessment */}
      <section className="w-full border-t border-border bg-gradient-to-r from-background via-primary/2 to-background">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-medium mb-4">
              <span className="w-1.5 h-1.5 bg-primary rounded-full"></span>
              Advanced AI Technology
            </div>
            <h2 className="text-2xl md:text-3xl font-bold mb-4">📊 AI-Powered Candidate Assessment</h2>
            <p className="text-base text-muted-foreground max-w-2xl mx-auto mb-6">
              Experience the future of candidate evaluation with our proprietary assessment methodology.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-card border border-border rounded-lg hover:shadow-md transition-all duration-300">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-sm">🧠</span>
                </div>
                <span className="text-sm font-medium text-foreground">Behavioral and skill-based insights</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-card border border-border rounded-lg hover:shadow-md transition-all duration-300">
                <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                  <span className="text-sm">📈</span>
                </div>
                <span className="text-sm font-medium text-foreground">Strength and gap analysis</span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-card border border-border rounded-lg hover:shadow-md transition-all duration-300">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-sm">🎯</span>
                </div>
                <span className="text-sm font-medium text-foreground">Overall fit score and detailed evaluation</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-card border border-border rounded-lg hover:shadow-md transition-all duration-300">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                  <span className="text-sm">⚡</span>
                </div>
                <span className="text-sm font-medium text-foreground">Instant Assessment Report generation</span>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 border border-primary/20 rounded-lg p-4 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent"></div>
            <p className="text-center text-sm text-foreground relative z-10">
              Even with only recorded interview transcripts, Botreload - Recruit Agent can assess candidates using linguistic, contextual, and semantic analysis — producing comprehensive Assessment Reports instantly.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits & CTA */}
      <section className="w-full border-t border-border bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-medium mb-4">
              <span className="w-1.5 h-1.5 bg-primary rounded-full"></span>
              Trusted by Recruiters
            </div>
            <h2 className="text-2xl md:text-3xl font-bold mb-4">🧠 Why Recruiters Love Botreload - Recruit Agent</h2>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-card border border-border rounded-lg p-4 text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform duration-300">
                <span className="text-xl">🚀</span>
              </div>
              <h3 className="text-sm font-semibold mb-1">70% Faster</h3>
              <p className="text-xs text-muted-foreground">Accelerates hiring cycles</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-4 text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform duration-300">
                <span className="text-xl">🕵️</span>
              </div>
              <h3 className="text-sm font-semibold mb-1">Deeper Insights</h3>
              <p className="text-xs text-muted-foreground">Beyond resume keywords</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-4 text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform duration-300">
                <span className="text-xl">🧩</span>
              </div>
              <h3 className="text-sm font-semibold mb-1">Seamless Integration</h3>
              <p className="text-xs text-muted-foreground">Works with your ATS/CRM</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-4 text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform duration-300">
                <span className="text-xl">⚡</span>
              </div>
              <h3 className="text-sm font-semibold mb-1">Secure & Compliant</h3>
              <p className="text-xs text-muted-foreground">Privacy-compliant architecture</p>
            </div>
          </div>

          <div className="text-center bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 border border-primary/20 rounded-xl p-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent"></div>
            <h2 className="text-xl md:text-2xl font-bold mb-4 relative z-10 text-foreground">💼 Transform Your Hiring with Botreload - Recruit Agent</h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-2xl mx-auto relative z-10">
              Stop searching manually. Stop screening endlessly. Start making data-driven, intelligent hiring decisions — at scale.
            </p>
            <div className="flex flex-wrap justify-center gap-3 relative z-10">
              <Link to="/login" className="px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5">Get Started Today</Link>
              <Link to="/app" className="px-6 py-3 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/90 text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5">Try Demo</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full border-t border-border">
        <div className="max-w-6xl mx-auto px-4 py-8 text-sm text-muted-foreground flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} Botreload - Recruit Agent</span>
          <div className="flex items-center gap-4">
            <Link to="/login" className="hover:underline">Login</Link>
            <Link to="/app" className="hover:underline">Enter App</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}







