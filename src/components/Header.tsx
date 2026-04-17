import React from 'react';
import { useAuth } from '../context/AuthContext';

const Header = () => {
  const { currentUser, userRole } = useAuth();
  
  return (
    <header className="hidden md:flex justify-between items-center w-full px-8 py-6 sticky top-0 z-40 bg-background/80 backdrop-blur-md">
      <div>
        <h1 className="text-xl font-headline font-bold text-on-surface">Overview</h1>
        <p className="text-sm font-label text-on-surface-variant">Here is your {userRole} dashboard summary today.</p>
      </div>
      
      <div className="flex items-center gap-6">
        <div className="relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">search</span>
          <input 
            type="text" 
            placeholder="Search records, appointments..." 
            className="pl-10 pr-4 py-2 bg-surface-container rounded-full text-sm font-body text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 w-64 transition-all"
          />
        </div>
        
        <div className="flex items-center gap-3 border-l border-outline-variant pl-6">
          <button className="relative w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container transition-colors">
            <span className="material-symbols-outlined">notifications</span>
            <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full block border-2 border-background"></span>
          </button>
          
          <div className="flex items-center gap-3 ml-2">
            <div className="text-right hidden lg:block">
              <div className="text-sm font-bold font-body text-on-surface leading-tight">{currentUser?.displayName || 'User'}</div>
              <div className="text-xs font-label text-on-surface-variant capitalize">{userRole}</div>
            </div>
            {currentUser?.photoURL ? (
              <img src={currentUser.photoURL} alt="Profile" className="w-10 h-10 rounded-full border border-surface-variant" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-primary font-bold">
                {currentUser?.email?.[0].toUpperCase() || 'U'}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
