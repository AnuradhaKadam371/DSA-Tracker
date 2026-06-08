import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, RotateCcw, BarChart3, Trophy,
  User, Shield, Plus, ChevronLeft, Code2,
} from 'lucide-react';
import { useUIStore } from '../../store/uiStore';
import { useAuthStore } from '../../store/authStore';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/problems', icon: BookOpen, label: 'My Problems' },
  { to: '/problems/add', icon: Plus, label: 'Add Problem' },
  { to: '/revision', icon: RotateCcw, label: "Today's Revisions" },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export default function Sidebar() {
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const { user } = useAuthStore();

  return (
    <aside className={`fixed left-0 top-0 h-full bg-secondary border-r border-border z-40 transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-16'}`}>
      <div className="flex items-center gap-3 p-4 border-b border-border">
        <div className="p-2 bg-accent/20 rounded-lg shrink-0">
          <Code2 size={20} className="text-accent" />
        </div>
        {sidebarOpen && <span className="font-bold text-lg truncate">DSA Tracker</span>}
        <button onClick={toggleSidebar} className="ml-auto text-text-secondary hover:text-text-primary shrink-0">
          <ChevronLeft size={18} className={`transition-transform ${!sidebarOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <nav className="p-3 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${
                isActive
                  ? 'bg-accent/15 text-accent-light'
                  : 'text-text-secondary hover:bg-card hover:text-text-primary'
              }`
            }
          >
            <Icon size={18} className="shrink-0" />
            {sidebarOpen && <span>{label}</span>}
          </NavLink>
        ))}

        {user?.role === 'admin' && (
          <>
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${
                  isActive ? 'bg-accent/15 text-accent-light' : 'text-text-secondary hover:bg-card hover:text-text-primary'
                }`
              }
            >
              <Shield size={18} className="shrink-0" />
              {sidebarOpen && <span>Admin</span>}
            </NavLink>
            <NavLink
              to="/admin/users"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${
                  isActive ? 'bg-accent/15 text-accent-light' : 'text-text-secondary hover:bg-card hover:text-text-primary'
                }`
              }
            >
              <Shield size={18} className="shrink-0 opacity-60" />
              {sidebarOpen && <span>Users</span>}
            </NavLink>
          </>
        )}
      </nav>
    </aside>
  );
}
