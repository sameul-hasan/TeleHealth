import React from 'react';
import { useAuth } from '../context/AuthContext';

const Header = () => {
  const { currentUser, userRole } = useAuth();

  const roleLabel = userRole ? `${userRole} workspace` : 'workspace';
  const displayName = currentUser?.displayName || currentUser?.email?.split('@')[0] || 'User';
  
  return (
    <header className="relative z-40 hidden w-full items-center justify-between gap-5 border-b border-white/65 bg-white/58 px-7 py-5 backdrop-blur-xl md:flex lg:px-8">
      <div className="pointer-events-none absolute -left-8 top-2 h-24 w-24 rounded-full bg-primary-container/20 blur-3xl"></div>
      <div className="pointer-events-none absolute right-8 top-0 h-24 w-24 rounded-full bg-secondary-container/20 blur-3xl"></div>

      <div className="relative">
        <p className="mb-1 inline-flex items-center gap-2 rounded-full border border-secondary/25 bg-secondary-container/28 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-secondary">
          <span className="material-symbols-outlined text-[13px]">verified_user</span>
          {roleLabel}
        </p>
        <h1 className="font-headline text-2xl font-black text-on-surface">Overview</h1>
        <p className="font-label text-sm text-on-surface-variant">Everything important for today is in one place.</p>
      </div>
      
      <div className="relative flex items-center gap-5">
        <div className="relative hidden lg:block">
          <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-outline">search</span>
          <input 
            type="text" 
            placeholder="Search records, appointments..." 
            className="w-72 rounded-full border border-outline-variant/35 bg-surface-container-lowest/88 py-2.5 pl-10 pr-4 text-sm text-on-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] transition-all placeholder:text-on-surface-variant/70 focus:border-primary/45 focus:outline-none focus:ring-4 focus:ring-primary/12"
          />
        </div>
        
        <div className="flex items-center gap-3 border-l border-outline-variant/45 pl-5">
          <button className="relative flex h-11 w-11 items-center justify-center rounded-full border border-outline-variant/30 bg-surface-container-lowest/80 text-on-surface-variant transition-colors hover:text-primary hover:bg-surface-container-low">
            <span className="material-symbols-outlined">notifications</span>
            <span className="absolute right-2 top-2 block h-2 w-2 rounded-full border-2 border-white bg-error"></span>
          </button>
          
          <div className="ml-1 flex items-center gap-3">
            <div className="hidden text-right lg:block">
              <div className="font-body text-sm font-bold leading-tight text-on-surface">{displayName}</div>
              <div className="font-label text-xs capitalize text-on-surface-variant">{userRole}</div>
            </div>
            {currentUser?.photoURL ? (
              <img src={currentUser.photoURL} alt="Profile" className="h-11 w-11 rounded-full border border-white shadow-[0_10px_24px_-14px_rgba(0,73,129,0.7)]" />
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-r from-primary to-secondary font-bold text-white shadow-[0_12px_24px_-14px_rgba(0,73,129,0.78)]">
                {displayName[0]?.toUpperCase() || 'U'}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
