import React, {useEffect, useState} from 'react';
import {NavLink, useLocation, useNavigate} from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navigation = () => {
  const {currentUser, userRole, logout} = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate('/');
    }
  };

  const openNewConsultation = () => {
    if (userRole === 'patient') {
      navigate('/appointments?book=1');
      return;
    }

    navigate('/appointments');
  };

  const getLinks = () => {
    const common = [
      { to: `/${userRole}`, icon: 'dashboard', label: 'Dashboard' },
      { to: '/appointments', icon: 'calendar_today', label: 'Appointments' },
      { to: '/payments', icon: 'credit_card', label: 'Payments' },
      { to: '/records', icon: 'description', label: 'Medical Records' },
      { to: '/schedule', icon: 'event_available', label: 'Schedule' },
      { to: '/messages', icon: 'chat', label: 'Messages' },
      { to: '/settings', icon: 'settings', label: 'Settings' },
    ];
    return common;
  };

  const navLinks = getLinks();
  const avatarInitial = currentUser?.displayName?.[0] || currentUser?.email?.[0] || 'U';
  const roleLabel = userRole || 'patient';

  const renderLinks = ({mobile = false} = {}) => (
    <>
      {navLinks.map((link) => (
        <NavLink
          key={link.label}
          to={link.to}
          className={({isActive}) =>
            `group flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-all duration-200 ease-in-out ${
              isActive
                ? 'border-primary/25 bg-white/82 text-primary shadow-[0_14px_28px_-24px_rgba(0,73,129,0.95)]'
                : 'border-transparent text-on-surface-variant hover:border-outline-variant/28 hover:bg-white/58 hover:text-on-surface'
            }`
          }
          onClick={mobile ? () => setIsMobileOpen(false) : undefined}
        >
          {({isActive}) => (
            <>
              <span
                className="material-symbols-outlined text-[20px]"
                style={isActive ? {fontVariationSettings: "'FILL' 1"} : {}}
              >
                {link.icon}
              </span>
              <span className="truncate text-sm font-semibold">{link.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </>
  );

  return (
    <>
      <aside className="relative hidden h-screen w-[280px] shrink-0 flex-col overflow-hidden border-r border-white/65 bg-[linear-gradient(160deg,rgba(234,244,255,0.9)_0%,rgba(247,253,255,0.87)_49%,rgba(229,248,238,0.88)_100%)] p-4 font-body text-sm font-medium text-primary backdrop-blur-xl md:flex">
        <div className="pointer-events-none absolute -left-16 top-[-40px] h-56 w-56 rounded-full bg-primary-container/20 blur-3xl"></div>
        <div className="pointer-events-none absolute -right-20 bottom-[-50px] h-60 w-60 rounded-full bg-secondary-container/20 blur-3xl"></div>

        <div className="relative mb-7 flex items-center gap-3 rounded-2xl border border-white/65 bg-white/70 px-3 py-3 shadow-[0_16px_32px_-24px_rgba(0,73,129,0.85)]">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-on-primary font-bold text-xl shadow-[0_12px_20px_-14px_rgba(0,73,129,0.9)]">
            <span className="material-symbols-outlined">health_and_safety</span>
          </div>
          <div>
            <div className="text-lg font-black leading-tight text-primary">TeleHealth</div>
            <div className="font-label text-xs capitalize text-on-surface-variant">{roleLabel} command center</div>
          </div>
        </div>
        
        {userRole !== 'admin' && (
          <button
            onClick={openNewConsultation}
            className="relative mb-5 flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-primary to-secondary px-4 py-3 font-semibold text-white shadow-[0_20px_34px_-24px_rgba(0,73,129,0.88)] transition hover:brightness-105"
          >
            <span className="absolute inset-0 -translate-x-full bg-[linear-gradient(112deg,transparent_22%,rgba(255,255,255,0.3)_45%,transparent_68%)] transition-transform duration-700 hover:translate-x-full"></span>
            <span className="material-symbols-outlined text-sm">add</span>
            <span className="relative">New Consultation</span>
          </button>
        )}

        <nav className="relative flex-1 space-y-1 overflow-y-auto pr-1">
          {renderLinks()}
        </nav>
        
        <div className="relative mt-4 rounded-2xl border border-white/65 bg-white/70 p-2 shadow-[0_16px_30px_-24px_rgba(0,73,129,0.8)]">
          <div className="mb-2 flex items-center gap-3 rounded-xl border border-outline-variant/25 bg-surface-container-lowest/85 px-3 py-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-primary to-secondary text-sm font-bold text-white">
              {avatarInitial.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-on-surface">{currentUser?.displayName || 'Care user'}</p>
              <p className="truncate text-xs capitalize text-on-surface-variant">{roleLabel}</p>
            </div>
          </div>

          <NavLink
            to="/messages"
            className="flex items-center gap-3 rounded-xl border border-transparent px-3 py-2 text-on-surface-variant transition-all duration-200 ease-in-out hover:border-outline-variant/28 hover:bg-white/58 hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-sm">contact_support</span>
            Support Inbox
          </NavLink>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 rounded-xl border border-transparent px-3 py-2 text-on-surface-variant transition-all duration-200 ease-in-out hover:border-outline-variant/28 hover:bg-white/58 hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-sm">logout</span>
            Logout
          </button>
        </div>
      </aside>

      <header className="sticky top-0 z-50 flex w-full items-center justify-between border-b border-white/60 bg-white/68 px-4 py-3 backdrop-blur-xl md:hidden">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsMobileOpen(true)}
            className="rounded-lg border border-outline-variant/35 bg-surface-container-lowest/88 p-2 text-on-surface-variant"
            aria-label="Open navigation menu"
          >
            <span className="material-symbols-outlined">menu</span>
          </button>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">health_and_safety</span>
            <div>
              <div className="font-headline text-xl font-bold leading-tight text-primary">TeleHealth</div>
              <div className="font-label text-[10px] uppercase tracking-[0.16em] text-on-surface-variant">{roleLabel} portal</div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="rounded-full border border-outline-variant/30 bg-surface-container-lowest/85 p-2 text-on-surface-variant transition-colors hover:text-primary">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-primary to-secondary text-sm font-bold text-white shadow-[0_10px_20px_-14px_rgba(0,73,129,0.75)]">
            {avatarInitial.toUpperCase()}
          </div>
        </div>
      </header>

      {isMobileOpen && (
        <div className="fixed inset-0 z-[60] md:hidden" role="dialog" aria-modal="true">
          <button
            className="absolute inset-0 bg-black/40"
            onClick={() => setIsMobileOpen(false)}
            aria-label="Close navigation menu"
          />
          <aside className="absolute left-0 top-0 flex h-full w-[88%] max-w-sm flex-col border-r border-white/65 bg-[linear-gradient(160deg,rgba(234,244,255,0.93)_0%,rgba(247,253,255,0.9)_49%,rgba(229,248,238,0.91)_100%)] p-4 backdrop-blur-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-on-primary">
                  <span className="material-symbols-outlined">health_and_safety</span>
                </div>
                <div>
                  <div className="text-lg font-black leading-tight text-primary">TeleHealth</div>
                  <div className="font-label text-xs capitalize text-on-surface-variant">{roleLabel} portal</div>
                </div>
              </div>
              <button
                onClick={() => setIsMobileOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant/35 bg-surface-container-lowest/85 text-on-surface-variant"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {userRole !== 'admin' && (
              <button
                onClick={openNewConsultation}
                className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-secondary px-4 py-2.5 font-semibold text-white shadow-[0_18px_30px_-24px_rgba(0,73,129,0.88)]"
              >
                <span className="material-symbols-outlined text-sm">add</span>
                New Consultation
              </button>
            )}

            <nav className="flex-1 space-y-1 overflow-y-auto">{renderLinks({mobile: true})}</nav>

            <div className="mt-4 space-y-2 border-t border-outline-variant/20 pt-4">
              <NavLink
                to="/messages"
                onClick={() => setIsMobileOpen(false)}
                className="w-full flex items-center gap-3 rounded-xl border border-transparent px-3 py-2 text-on-surface-variant transition-all duration-200 ease-in-out hover:border-outline-variant/28 hover:bg-white/58 hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-sm">contact_support</span>
                Support Inbox
              </NavLink>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 rounded-xl border border-transparent px-3 py-2 text-on-surface-variant transition-all duration-200 ease-in-out hover:border-outline-variant/28 hover:bg-white/58 hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-sm">logout</span>
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};

export default Navigation;
