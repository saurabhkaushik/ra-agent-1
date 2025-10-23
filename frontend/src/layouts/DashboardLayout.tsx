import { Outlet } from 'react-router-dom';
import { Navigation } from '../components/Navigation';

export function DashboardLayout() {
  return (
    <div className="min-h-screen bg-background">
      <div className="flex">
        {/* Left Navigation (hidden on small screens) */}
        <div className="hidden md:block">
          <Navigation />
        </div>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}




