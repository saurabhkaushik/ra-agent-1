import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Briefcase, Upload, Home, Users, LogOut, User, ClipboardList, FileCheck, MessageSquare, Shield } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';

const navItems = [
  {
    title: 'Dashboard',
    href: '/',
    icon: Home,
  },
  {
    title: 'Job Matching',
    href: '/matching',
    icon: Briefcase,
  },
  {
    title: 'Candidate Screening',
    href: '/screening',
    icon: ClipboardList,
  },
  {
    title: 'Candidate Assessment',
    href: '/assessment',
    icon: FileCheck,
  },
  {
    title: 'Chat with Profiles',
    href: '/chat',
    icon: MessageSquare,
  },
  {
    title: 'Candidates',
    href: '/candidates',
    icon: Users,
  },
  {
    title: 'Upload Candidate',
    href: '/upload',
    icon: Upload,
  },
  {
    title: 'Job Descriptions',
    href: '/job-descriptions',
    icon: Briefcase,
  },
];

export function Navigation() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, hasRole } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  
  const isAdmin = hasRole(['admin']);

  return (
    <nav className="w-64 min-h-screen bg-card border-r border-border flex flex-col">
      {/* Logo/Header */}
      <div className="p-6 border-b border-border">
        <Link to="/" className="text-xl font-bold text-foreground hover:underline focus:outline-none">
          Recruiting Agent
        </Link>
        <p className="text-sm text-muted-foreground mt-1">
          AI-Powered Recruiting
        </p>
      </div>

      {/* User Profile */}
      {user && (
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-3">
            {user.picture ? (
              <img
                src={user.picture}
                alt={user.name}
                className="w-10 h-10 rounded-full"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
                <User className="w-5 h-5 text-primary-foreground" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {user.full_name || user.name}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {user.email}
              </p>
              {user.role && (
                <span className="inline-block mt-1 px-2 py-0.5 text-xs font-medium rounded bg-primary/10 text-primary border border-primary/20 capitalize">
                  {user.role}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Navigation Items */}
      <div className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.href;
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  to={item.href}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.title}</span>
                </Link>
              </li>
            );
          })}
          
          {/* Admin Dashboard - Only visible to admins */}
          {isAdmin && (
            <li>
              <Link
                to="/admin"
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                  location.pathname === '/admin'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <Shield className="h-5 w-5" />
                <span className="font-medium">Admin Dashboard</span>
              </Link>
            </li>
          )}
        </ul>
      </div>

      {/* Logout Button */}
      <div className="p-4 border-t border-border">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
        >
          <LogOut className="h-5 w-5" />
          <span className="font-medium">Logout</span>
        </button>
        <div className="text-xs text-muted-foreground mt-4">
          <p>Version 1.0.0</p>
          <p className="mt-1">Powered by Google Gemini</p>
        </div>
      </div>
    </nav>
  );
}

