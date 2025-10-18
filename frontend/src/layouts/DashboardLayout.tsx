import { Outlet } from 'react-router-dom';
import { Navigation } from '../components/Navigation';

export function DashboardLayout() {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Left Navigation */}
      <Navigation />

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}




