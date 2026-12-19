import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  Cpu,
  BookOpen,
  GraduationCap,
  Glasses,
  Film,
  Bot,
  Wrench,
  TrendingUp,
  Settings,
  BarChart3,
  ShieldAlert,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/machines', label: 'Explore Machines', icon: Cpu },
  { to: '/knowledge-bank', label: 'Knowledge Bank', icon: BookOpen },
  { to: '/academy', label: 'Learning Academy', icon: GraduationCap },
  { to: '/live-lab', label: 'Live & Smart Glasses Lab', icon: Glasses },
  { to: '/video-bank', label: 'Video Data Bank', icon: Film },
  { to: '/ai-assistant', label: 'AI Repair Assistant', icon: Bot },
  { to: '/simulator', label: 'Repair Simulator', icon: Wrench },
  { to: '/progress', label: 'My Progress', icon: TrendingUp },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isTrainerOrAdmin = user && ['trainer', 'admin'].includes(user.role);
  const isAdmin = user && user.role === 'admin';

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white/95 backdrop-blur-md border-r border-[#E5E5E2] text-ink w-64 select-none">
      <div className="px-5 py-5 border-b border-[#EEEEEC] flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#0A0A0A] flex items-center justify-center text-white font-bold text-xs tracking-tighter">
            SF
          </div>
          <div>
            <div className="font-bold text-sm tracking-[0.12em] uppercase text-ink leading-none">
              SKILLFORGE
            </div>
            <div className="text-[10px] text-muted mt-1 font-mono tracking-wider">VISION · ACADEMY</div>
          </div>
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1 rounded-full hover:bg-[#F4F4F2]"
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
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#0A0A0A] text-white shadow-sm'
                    : 'text-muted hover:bg-[#F4F4F2] hover:text-ink'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}

        {isTrainerOrAdmin && (
          <div className="pt-4 mt-4 border-t border-[#EEEEEC] space-y-1">
            <div className="px-3.5 pb-1 text-[10px] font-mono uppercase tracking-wider text-muted">
              {isAdmin ? 'Trainer & Admin' : 'Trainer Studio'}
            </div>
            <NavLink
              to="/analytics"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive ? 'bg-[#0A0A0A] text-white' : 'text-muted hover:bg-[#F4F4F2] hover:text-ink'
                }`
              }
            >
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span>Analytics &amp; Learners</span>
            </NavLink>
            {isAdmin && (
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive ? 'bg-[#0A0A0A] text-white' : 'text-muted hover:bg-[#F4F4F2] hover:text-ink'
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

      <div className="p-4 border-t border-[#EEEEEC] bg-[#FAFAFA]">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-[#0A0A0A] text-white flex items-center justify-center font-semibold text-sm">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold truncate text-ink">{user?.name}</div>
            <div className="text-xs text-muted capitalize font-mono">{user?.role}</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-full border border-[#DCDCD7] bg-white hover:bg-[#0A0A0A] hover:text-white text-xs font-medium transition-colors"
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
          <div className="fixed inset-0 bg-black/30 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Minimal Header */}
        <header className="bg-background/80 backdrop-blur-md border-b border-[#E5E5E2] px-4 sm:px-8 py-3.5 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-full border border-[#D4D4CE] bg-white text-ink"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-muted">
              <NavLink to="/" end className={({ isActive }) => (isActive ? 'text-ink font-semibold' : 'hover:text-ink')}>
                Home
              </NavLink>
              <NavLink to="/machines" className={({ isActive }) => (isActive ? 'text-ink font-semibold' : 'hover:text-ink')}>
                Machines
              </NavLink>
              <NavLink to="/live-lab" className={({ isActive }) => (isActive ? 'text-ink font-semibold' : 'hover:text-ink')}>
                Smart Glasses
              </NavLink>
              <NavLink to="/knowledge-bank" className={({ isActive }) => (isActive ? 'text-ink font-semibold' : 'hover:text-ink')}>
                Knowledge
              </NavLink>
              <NavLink to="/ai-assistant" className={({ isActive }) => (isActive ? 'text-ink font-semibold' : 'hover:text-ink')}>
                ForgeAI
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block text-[11px] font-mono px-3 py-1 rounded-full bg-white border border-[#E5E5E2] text-muted capitalize">
              {user?.role}
            </span>
            <Link
              to="/live-lab"
              className="inline-flex items-center gap-2 pl-4 pr-1.5 py-1.5 rounded-full bg-[#0A0A0A] text-white text-xs font-medium hover:bg-[#262626] transition-colors"
            >
              <span>Live Lab</span>
              <span className="w-6 h-6 rounded-full bg-white text-[#0A0A0A] flex items-center justify-center">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
