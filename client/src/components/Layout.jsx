import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Cpu,
  BookOpen,
  GraduationCap,
  Video,
  Glasses,
  Film,
  Bot,
  Wrench,
  ClipboardCheck,
  TrendingUp,
  Award,
  Settings,
  BarChart3,
  ShieldAlert,
  LogOut,
  Menu,
  X,
  Factory,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/machines', label: 'Explore Machines', icon: Cpu },
  { to: '/knowledge-bank', label: 'Knowledge Bank', icon: BookOpen },
  { to: '/academy', label: 'Learning Academy', icon: GraduationCap },
  { to: '/live-lab', label: 'Live Training Lab', icon: Video },
  { to: '/smart-glasses', label: 'Smart Glasses Lab', icon: Glasses },
  { to: '/video-bank', label: 'Video Data Bank', icon: Film },
  { to: '/ai-assistant', label: 'AI Repair Assistant', icon: Bot },
  { to: '/simulator', label: 'Repair Simulator', icon: Wrench },
  { to: '/assessments', label: 'Assessments', icon: ClipboardCheck },
  { to: '/progress', label: 'My Progress', icon: TrendingUp },
  { to: '/certificates', label: 'Certificates', icon: Award },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isTrainerOrAdmin = user && ['trainer', 'admin'].includes(user.role);
  const isAdmin = user && user.role === 'admin';

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-secondary text-white w-64 select-none">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center text-ink font-bold shadow-sm">
            <Factory className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-base tracking-tight leading-none">SkillForge AI</div>
            <div className="text-[11px] text-white/65 mt-1 font-mono">INDUSTRIAL ACADEMY</div>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1 rounded hover:bg-white/10"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-accent text-ink font-semibold shadow-sm'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}

        {isTrainerOrAdmin && (
          <div className="pt-4 mt-4 border-t border-white/10 space-y-1">
            <div className="px-3 pb-1 text-[10px] font-mono uppercase tracking-wider text-accent/90">
              {isAdmin ? 'Trainer & Admin' : 'Trainer Studio'}
            </div>
            <NavLink
              to="/analytics"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-accent text-ink font-semibold' : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span>Analytics & Learners</span>
            </NavLink>
            {isAdmin && (
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-accent text-ink font-semibold' : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Admin Console</span>
              </NavLink>
            )}
          </div>
        )}
      </nav>

      <div className="p-4 border-t border-white/10 bg-black/15">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-primary border border-accent/40 flex items-center justify-center font-semibold text-sm text-accent">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold truncate">{user?.name}</div>
            <div className="text-xs text-white/65 capitalize font-mono">{user?.role}</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-white/10 hover:bg-danger/80 text-xs font-medium transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden bg-surface border-b border-[#E2E6DF] px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg border border-[#D4DBD3] text-ink"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="font-bold text-primary flex items-center gap-2">
            <Factory className="w-4 h-4 text-accent" />
            SkillForge AI
          </div>
          <span className="text-xs font-mono px-2 py-0.5 rounded bg-primary/10 text-primary capitalize">
            {user?.role}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
