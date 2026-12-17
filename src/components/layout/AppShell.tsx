import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Briefcase,
  ClipboardList,
  Download,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Map as MapIcon,
  Menu,
  PlusCircle,
  RotateCcw,
  ShieldAlert,
  UserCheck,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp } from '../../app/AppContext';
import { useOfflineQueue } from '../../hooks/useOfflineQueue';
import { usePwaInstall } from '../../hooks/usePwaInstall';
import type { UserRole } from '../../types/auth';
import { BrandLogo } from '../ui/BrandLogo';
import { RoleBadge } from '../ui/Badges';
import { useToast } from '../ui/ToastProvider';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, allMissingCases, sightings, loginAsPreset, logout, resetDemoData } = useApp();
  const { isOnline, queue } = useOfflineQueue();
  const { canInstall, triggerInstall } = usePwaInstall();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pendingMissingCount = allMissingCases.filter(
    (c) => c.verificationStatus === 'pending_verification'
  ).length;
  const pendingSightingsCount = sightings.filter((s) => s.status === 'pending_review').length;
  const adminBadge = pendingMissingCount + pendingSightingsCount;

  const citizenLinks: NavItem[] = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/dashboard', label: 'Citizen Dashboard', icon: LayoutDashboard },
    { to: '/map', label: 'Live Civic Map', icon: MapIcon },
    { to: '/report', label: 'Report Issue', icon: PlusCircle },
    { to: '/issues', label: 'Complaint Tracking', icon: ClipboardList },
    { to: '/missing', label: 'Missing Persons', icon: UserCheck },
  ];

  const opsLinks: NavItem[] = [
    { to: '/officer', label: 'Dept. Officer', icon: Briefcase },
    { to: '/admin', label: 'Admin Console', icon: ShieldAlert, badge: adminBadge },
    { to: '/analytics', label: 'Civic Analytics', icon: BarChart3 },
  ];

  const handleRoleSwitch = async (role: UserRole) => {
    const nextUser = await loginAsPreset(role);
    pushToast({
      title: `Switched to ${nextUser.name}`,
      description: `Active demo role: ${role.toUpperCase()}`,
      tone: 'info',
    });
    if (role === 'admin') navigate('/admin');
    else if (role === 'officer') navigate('/officer');
    else navigate('/dashboard');
    setMobileMenuOpen(false);
  };

  const handleReset = async () => {
    await resetDemoData();
    pushToast({
      title: 'Demo Data Reset',
      description: 'Restored initial synthetic civic issues and fictional missing-person alerts.',
      tone: 'success',
    });
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-teal-600 text-white shadow-sm'
        : 'text-slate-300 hover:bg-navy-800 hover:text-white'
    }`;

  return (
    <div className="min-h-screen bg-slate-50 text-navy-900 flex flex-col lg:flex-row">
      {/* Desktop Navy Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:fixed lg:inset-y-0 bg-navy-900 text-white border-r border-navy-800">
        <div className="flex h-16 items-center justify-between px-5 border-b border-navy-800">
          <Link to="/" aria-label="ROADWATCH Home">
            <BrandLogo />
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div>
            <p className="px-3.5 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Citizen &amp; Public
            </p>
            <nav className="space-y-1">
              {citizenLinks.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.to === '/'} className={navLinkClass}>
                  <span className="flex items-center gap-3">
                    <item.icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </span>
                </NavLink>
              ))}
            </nav>
          </div>

          <div>
            <p className="px-3.5 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Operations &amp; Insights
            </p>
            <nav className="space-y-1">
              {opsLinks.map((item) => (
                <NavLink key={item.to} to={item.to} className={navLinkClass}>
                  <span className="flex items-center gap-3">
                    <item.icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Quick Demo Role Switcher */}
          <div className="rounded-xl bg-navy-800/80 p-3 border border-navy-700/80 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
              Demo Role Switcher
            </p>
            <div className="grid grid-cols-3 gap-1">
              {(['citizen', 'officer', 'admin'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => void handleRoleSwitch(role)}
                  className={`rounded-lg px-2 py-1.5 text-xs font-semibold capitalize transition-colors ${
                    user?.role === role
                      ? 'bg-teal-500 text-navy-950'
                      : 'bg-navy-900 text-slate-300 hover:bg-navy-700'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* User Footer */}
        <div className="border-t border-navy-800 p-3 space-y-2.5">
          {user ? (
            <div className="rounded-xl bg-navy-950/60 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs font-semibold text-white">{user.name}</p>
                <RoleBadge role={user.role} />
              </div>
              <p className="mt-0.5 truncate text-[11px] text-slate-400">{user.ward}</p>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-navy-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-navy-700"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
                <button
                  type="button"
                  onClick={() => void handleReset()}
                  title="Reset demo data"
                  className="inline-flex items-center justify-center rounded-lg bg-navy-800 p-1.5 text-slate-300 hover:bg-navy-700 hover:text-teal-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <Link
              to="/login"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-teal-500"
            >
              <LogIn className="h-4 w-4" />
              Citizen Sign In
            </Link>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {/* Mobile Top Navbar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-navy-900 px-4 text-white shadow-sm lg:hidden">
          <Link to="/" aria-label="ROADWATCH Home">
            <BrandLogo />
          </Link>
          <div className="flex items-center gap-2">
            {canInstall && (
              <button
                type="button"
                onClick={() => void triggerInstall()}
                className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1.5 text-xs font-semibold text-white"
              >
                <Download className="h-3.5 w-3.5" />
                Install
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-slate-200 hover:bg-navy-800"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Demo & Offline Status Strip */}
        <div className="border-b border-slate-200 bg-white px-4 py-2 text-xs text-slate-600 sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-2.5 py-0.5 text-[11px] font-bold text-teal-300">
                DEMO MODE
              </span>
              <span className="text-slate-600">
                Local browser store &amp; simulated AI triage. No live Supabase or Gemini API connected.
              </span>
            </div>

            <div className="flex items-center gap-3">
              {queue.length > 0 && (
                <Link
                  to="/report"
                  className="rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800"
                >
                  {queue.length} Offline Draft(s)
                </Link>
              )}
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  isOnline ? 'text-teal-700' : 'text-amber-700'
                }`}
              >
                {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
                {isOnline ? 'Online' : 'Offline Mode'}
              </span>
              {canInstall && (
                <button
                  type="button"
                  onClick={() => void triggerInstall()}
                  className="hidden lg:inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 font-semibold text-white hover:bg-teal-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  Install PWA
                </button>
              )}
              {!user && (
                <Link to="/login" className="font-semibold text-teal-700 hover:underline">
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Page Container */}
        <main className="flex-1 pb-24 lg:pb-10">
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 flex w-80 max-w-[85vw] flex-col bg-navy-900 text-white shadow-2xl">
            <div className="flex h-14 items-center justify-between border-b border-navy-800 px-4">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-2 text-slate-300 hover:bg-navy-800"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              <nav className="space-y-1">
                {[...citizenLinks, ...opsLinks].map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMobileMenuOpen(false)}
                    className={navLinkClass}
                  >
                    <span className="flex items-center gap-3">
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-bold">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                ))}
              </nav>

              <div className="rounded-xl bg-navy-800 p-3 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
                  Switch Demo Role
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['citizen', 'officer', 'admin'] as UserRole[]).map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => void handleRoleSwitch(role)}
                      className={`rounded-lg py-2 text-xs font-semibold capitalize ${
                        user?.role === role
                          ? 'bg-teal-500 text-navy-950'
                          : 'bg-navy-900 text-slate-300'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 border-t border-navy-800 pt-4">
                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                      navigate('/login');
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy-800 py-2.5 text-sm font-semibold"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out ({user.role})
                  </button>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white"
                  >
                    <LogIn className="h-4 w-4" />
                    Sign In / Register
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => void handleReset()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-navy-700 py-2 text-xs font-medium text-slate-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Demo Store
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fixed Bottom Navigation */}
      <nav
        aria-label="Mobile Primary Navigation"
        className="fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe lg:hidden"
      >
        <div className="grid grid-cols-5">
          {[
            { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { to: '/map', label: 'Map', icon: MapIcon },
            { to: '/report', label: 'Report', icon: PlusCircle },
            { to: '/issues', label: 'Track', icon: ClipboardList },
            { to: '/missing', label: 'Missing', icon: UserCheck },
          ].map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition-colors ${
                  isActive ? 'text-teal-700' : 'text-slate-500 hover:text-navy-900'
                }`
              }
            >
              <tab.icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
