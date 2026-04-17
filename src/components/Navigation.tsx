import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navigation = () => {
  const { userRole, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const getLinks = () => {
    const common = [
      { to: `/${userRole}`, icon: 'dashboard', label: 'Dashboard' },
      { to: '/appointments', icon: 'calendar_today', label: 'Appointments' },
      { to: '/records', icon: 'description', label: 'Medical Records' },
      { to: '/schedule', icon: 'event_available', label: 'Schedule' },
      { to: '/messages', icon: 'chat', label: 'Messages' },
      { to: '/settings', icon: 'settings', label: 'Settings' },
    ];
    return common;
  };

  return (
    <>
      <aside className="bg-surface-container text-primary font-body text-sm font-medium h-screen w-64 border-r-0 flex-col p-4 gap-2 hidden md:flex shrink-0">
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-primary text-on-primary font-bold text-xl">
            <span className="material-symbols-outlined">health_and_safety</span>
          </div>
          <div>
            <div className="text-lg font-black text-primary leading-tight">TeleHealth</div>
            <div className="text-xs text-on-surface-variant font-label">Clinical Atelier</div>
          </div>
        </div>
        
        {userRole !== 'admin' && (
          <button className="w-full bg-primary text-on-primary rounded-md py-2.5 px-4 font-semibold mb-6 flex items-center justify-center gap-2 hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-sm">
            <span className="material-symbols-outlined text-sm">add</span>
            New Consultation
          </button>
        )}

        <nav className="flex-1 space-y-1 overflow-y-auto">
          {getLinks().map(link => (
            <NavLink
              key={link.label}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-200 ease-in-out ${
                  isActive
                    ? 'bg-surface-container-lowest text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-highest'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="material-symbols-outlined" style={isActive ? {fontVariationSettings: "'FILL' 1"} : {}}>
                    {link.icon}
                  </span>
                  {link.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        
        <div className="mt-auto space-y-1 pt-4 border-t border-outline-variant/15">
          <a href="/help" className="flex items-center gap-3 px-3 py-2 text-on-surface-variant hover:text-primary hover:bg-surface-container-highest transition-all duration-200 ease-in-out rounded-md">
            <span className="material-symbols-outlined text-sm">contact_support</span>
            Help Center
          </a>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 text-on-surface-variant hover:text-primary hover:bg-surface-container-highest transition-all duration-200 ease-in-out rounded-md">
            <span className="material-symbols-outlined text-sm">logout</span>
            Logout
          </button>
        </div>
      </aside>

      <header className="bg-background/80 backdrop-blur-xl text-primary font-headline tracking-tight docked full-width top-0 sticky z-50 flex justify-between items-center w-full px-6 py-3 md:hidden">
        <div className="flex items-center gap-4">
          <button className="text-on-surface-variant md:hidden">
            <span className="material-symbols-outlined">menu</span>
          </button>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">health_and_safety</span>
            <div className="text-xl font-bold">TeleHealth</div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button className="text-on-surface-variant hover:bg-surface-container transition-colors p-2 rounded-full">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <div className="w-8 h-8 rounded-full bg-surface-container-highest overflow-hidden">
            <span className="material-symbols-outlined w-full h-full flex items-center justify-center">person</span>
          </div>
        </div>
      </header>
    </>
  );
};

export default Navigation;
