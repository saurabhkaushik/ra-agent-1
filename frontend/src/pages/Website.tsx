import { Link } from 'react-router-dom';

export default function Website() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="w-full border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold">Recruiting Agent</Link>
          <div className="flex items-center gap-3">
            <Link to="/login" className="px-4 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90">Login</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="w-full">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">AI-Powered Recruitment Analytics and Workflow</h1>
            <p className="mt-4 text-muted-foreground text-base md:text-lg">Find, assess, and manage candidates faster with a modern recruiting platform. Track analytics, manage job descriptions, run assessments, and chat with profiles in one place.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/login" className="px-5 py-3 rounded-md bg-primary text-primary-foreground hover:bg-primary/90">Login</Link>
              <Link to="/app" className="px-5 py-3 rounded-md bg-secondary text-secondary-foreground hover:bg-secondary/90">Enter App</Link>
            </div>
          </div>
          <div className="bg-card border border-border rounded-xl p-6 md:p-8">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-background/80 border border-border rounded-lg p-4">
                <div className="text-sm text-muted-foreground">Analytics</div>
                <div className="text-2xl font-bold mt-1">Dashboard</div>
              </div>
              <div className="bg-background/80 border border-border rounded-lg p-4">
                <div className="text-sm text-muted-foreground">Manage</div>
                <div className="text-2xl font-bold mt-1">Jobs & Reports</div>
              </div>
              <div className="bg-background/80 border border-border rounded-lg p-4">
                <div className="text-sm text-muted-foreground">Assess</div>
                <div className="text-2xl font-bold mt-1">Candidates</div>
              </div>
              <div className="bg-background/80 border border-border rounded-lg p-4">
                <div className="text-sm text-muted-foreground">Chat</div>
                <div className="text-2xl font-bold mt-1">Profiles</div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-4">Fully responsive. Optimized for mobile and desktop.</p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="w-full border-t border-border">
        <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold">Recruitment Analytics</h3>
            <p className="text-sm text-muted-foreground mt-2">Track candidate pipeline, activities, chat usage, and assessment outcomes.</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold">Job Descriptions</h3>
            <p className="text-sm text-muted-foreground mt-2">Create, edit, and manage job descriptions with dark theme support.</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold">Assessments</h3>
            <p className="text-sm text-muted-foreground mt-2">Generate questions, capture answers, and save assessment reports.</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold">Vector Search</h3>
            <p className="text-sm text-muted-foreground mt-2">Find candidates using semantic search powered by embeddings.</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold">Bulk Upload</h3>
            <p className="text-sm text-muted-foreground mt-2">Upload resumes in bulk (PDF/DOC/DOCX) and auto-extract profiles.</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold">Dark Theme</h3>
            <p className="text-sm text-muted-foreground mt-2">Consistent Cursor-like dark theme across all pages and modals.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full border-t border-border">
        <div className="max-w-6xl mx-auto px-4 py-8 text-sm text-muted-foreground flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} Recruiting Agent</span>
          <div className="flex items-center gap-4">
            <Link to="/login" className="hover:underline">Login</Link>
            <Link to="/app" className="hover:underline">Enter App</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}







