import { useState } from 'react';
import { Menu, X, Bell, Sparkles } from 'lucide-react';
import type { AuthUser } from '../types/portal';

export type PortalSection =
  | 'home'
  | 'awareness'
  | 'calculators'
  | 'schemes'
  | 'community'
  | 'dashboard'
  | 'admin'
  | 'spring-boot';

interface TopBarProps {
  activeSection: PortalSection;
  onNavigate: (section: PortalSection) => void;
  currentUser: AuthUser | null;
  unreadNotifications: number;
  onOpenAuth: (mode?: 'login' | 'register' | 'admin') => void;
  onOpenNotifications: () => void;
  onOpenAdvisor: () => void;
  onLogout: () => void;
}

export function TopBar({
  activeSection,
  onNavigate,
  currentUser,
  unreadNotifications,
  onOpenAuth,
  onOpenNotifications,
  onOpenAdvisor,
  onLogout,
}: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const primaryNav: Array<{ id: PortalSection; label: string }> = [
    { id: 'home', label: 'Home' },
    { id: 'awareness', label: 'Awareness' },
    { id: 'calculators', label: 'Calculators' },
    { id: 'schemes', label: 'Schemes' },
    { id: 'community', label: 'Community' },
  ];

  return (
    <div className="sticky top-0 z-40 bg-white border-b border-slate-200">
      {/* Primary Top Bar: strict 3-zone contract */}
      <header className="max-w-7xl mx-auto flex items-center justify-between gap-8 px-4 sm:px-6 lg:px-8 h-16">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display hover:text-emerald-800 transition-colors"
        >
          GreenGrid Commons
        </button>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          {primaryNav.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                activeSection === item.id
                  ? 'text-emerald-800 border-emerald-700 font-semibold'
                  : 'border-transparent hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {currentUser ? (
            <button
              type="button"
              onClick={() =>
                onNavigate(currentUser.role === 'ADMIN' && activeSection !== 'admin' ? 'dashboard' : 'dashboard')
              }
              className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 transition-colors whitespace-nowrap shrink-0"
            >
              My Dashboard
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Secondary Workspace Utility Bar (outside header contract, quick access to all portal tools) */}
      <div className="bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-4 text-xs font-medium text-slate-600 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeSection === 'dashboard' ? 'text-emerald-800 font-semibold' : 'hover:text-slate-900'
              }`}
            >
              Resident Dashboard
            </button>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeSection === 'admin' ? 'text-emerald-800 font-semibold' : 'hover:text-slate-900'
              }`}
            >
              Admin Console
            </button>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <button
              type="button"
              onClick={() => onNavigate('spring-boot')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeSection === 'spring-boot' ? 'text-emerald-800 font-semibold' : 'hover:text-slate-900'
              }`}
            >
              Spring Boot Source
            </button>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenAdvisor}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-emerald-900 bg-emerald-100/80 hover:bg-emerald-100 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Energy Advisor
            </button>

            <button
              type="button"
              onClick={onOpenNotifications}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200/70 rounded-md transition-colors whitespace-nowrap shrink-0"
              aria-label="Open community notifications"
            >
              <Bell className="w-3.5 h-3.5" />
              <span className="tabular-nums">Alerts ({unreadNotifications})</span>
            </button>

            {currentUser ? (
              <div className="flex items-center gap-2 text-xs text-slate-700 whitespace-nowrap shrink-0">
                <span className="font-medium truncate max-w-[140px]">{currentUser.name}</span>
                <span className="text-slate-400">·</span>
                <span className="font-mono tabular-nums text-emerald-800 font-semibold">
                  {currentUser.points} pts
                </span>
                <span className="text-slate-400">·</span>
                <button
                  type="button"
                  onClick={onLogout}
                  className="text-slate-600 hover:text-slate-900 font-medium underline"
                >
                  Log out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="text-xs font-semibold text-emerald-800 hover:underline whitespace-nowrap shrink-0"
              >
                Create Account
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-2">
          {primaryNav.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id);
                setMobileMenuOpen(false);
              }}
              className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                activeSection === item.id
                  ? 'bg-emerald-50 text-emerald-900 font-semibold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-slate-200 flex gap-2">
            {currentUser ? (
              <button
                type="button"
                onClick={() => {
                  onNavigate('dashboard');
                  setMobileMenuOpen(false);
                }}
                className="flex-1 py-2.5 bg-emerald-800 text-white text-xs font-semibold rounded-lg"
              >
                My Dashboard
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onOpenAuth('login');
                    setMobileMenuOpen(false);
                  }}
                  className="flex-1 py-2.5 bg-emerald-800 text-white text-xs font-semibold rounded-lg"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenAuth('register');
                    setMobileMenuOpen(false);
                  }}
                  className="flex-1 py-2.5 border border-slate-300 text-slate-800 text-xs font-semibold rounded-lg"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
