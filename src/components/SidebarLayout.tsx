import {
  Bot,
  Briefcase,
  Compass,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Trophy,
  UserCheck,
  X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { ModuleId, ReadinessBreakdown, StudentProfile } from '../types/careeros.ts';

interface SidebarLayoutProps {
  activeModule: ModuleId;
  onSelectModule: (mod: ModuleId) => void;
  profile: StudentProfile;
  readiness: ReadinessBreakdown;
  saveStatus: 'saved' | 'saving' | 'error';
  onSignOut: () => void;
  children: ReactNode;
}

const NAV_ITEMS: Array<{ id: ModuleId; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'roadmap', label: 'Roadmap', icon: Map },
  { id: 'learn', label: 'Learn & Upskill', icon: GraduationCap },
  { id: 'build', label: 'Build & Showcase', icon: FolderGit2 },
  { id: 'opportunities', label: 'Opportunities', icon: Trophy },
  { id: 'identity', label: 'Professional Identity', icon: UserCheck },
  { id: 'jobs', label: 'Internships & Jobs', icon: Briefcase },
  { id: 'agent', label: 'AI Career Agent', icon: Bot },
];

export function SidebarLayout({
  activeModule,
  onSelectModule,
  profile,
  readiness,
  saveStatus,
  onSignOut,
  children,
}: SidebarLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeItem = NAV_ITEMS.find((n) => n.id === activeModule) || NAV_ITEMS[0];

  const handleNav = (id: ModuleId) => {
    onSelectModule(id);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#080D1A] px-4 py-5 border-r border-slate-800/80">
      <div>
        <div className="flex items-center justify-between px-2 pb-5 border-b border-slate-800/80">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="font-display text-xl font-bold tracking-tight text-white cursor-pointer"
          >
            CareerOS
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Active Goal & Readiness Summary */}
        <div className="mt-4 rounded-xl border border-slate-800/90 bg-slate-900/50 p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Career Readiness</span>
            <span className="font-mono-num font-semibold text-blue-400">
              {readiness.overallScore}/100
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-300"
              style={{ width: `${readiness.overallScore}%` }}
            />
          </div>
          <p className="mt-2.5 truncate text-xs font-medium text-slate-200" title={profile.careerGoal}>
            Goal: {profile.careerGoal}
          </p>
        </div>

        {/* Navigation Links */}
        <nav className="mt-5 space-y-1" aria-label="CareerOS Modules">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeModule;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600/20 to-violet-600/15 text-white border border-blue-500/30'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100 border border-transparent'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-blue-400' : 'text-slate-500'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Student Footer */}
      <div className="mt-6 border-t border-slate-800/80 pt-4">
        <div className="flex items-center gap-3 px-2">
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            referrerPolicy="no-referrer"
            className="h-9 w-9 rounded-full object-cover border border-slate-700 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{profile.name}</p>
            <p className="truncate text-xs text-slate-400">{profile.college}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="mt-3 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 hover:bg-slate-900 hover:text-slate-200 transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#060913] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-800/80 bg-[#060913]/85 px-4 py-3.5 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-800 p-2 text-slate-300 hover:bg-slate-900 lg:hidden cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 hidden sm:inline">CareerOS</span>
              <span className="text-slate-600 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-white truncate">{activeItem.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="text-xs text-slate-400 hidden sm:inline whitespace-nowrap">
              {saveStatus === 'saving'
                ? 'Saving changes...'
                : saveStatus === 'error'
                  ? 'Save error — retrying'
                  : 'All changes saved'}
            </span>
            <button
              type="button"
              onClick={() => onSelectModule('agent')}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:from-blue-500 hover:to-violet-500 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Bot className="h-3.5 w-3.5" />
              Ask Career Agent
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
