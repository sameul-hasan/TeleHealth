import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navigation from './Navigation';
import Header from './Header';

const resolveRoleHome = (role) => {
  if (role === 'doctor') return '/doctor';
  if (role === 'admin') return '/admin';
  return '/patient';
};

export const ProtectedRoute = ({ allowedRoles }) => {
  const { currentUser, userRole, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-surface-container border-t-primary rounded-full animate-spin"></div>
          <p className="font-label text-on-surface-variant animate-pulse">Loading securely...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) return <Navigate to="/login" replace />;
  if (Array.isArray(allowedRoles) && userRole && !allowedRoles.includes(userRole)) {
    return <Navigate to={resolveRoleHome(userRole)} replace />;
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background selection:bg-primary-container selection:text-on-primary-container">
      <div className="pointer-events-none absolute inset-0 -z-30 auth-grid-overlay"></div>
      <div
        className="pointer-events-none absolute inset-0 -z-20"
        style={{
          background:
            'radial-gradient(circle at 14% 9%, rgba(20,97,164,0.16), transparent 31%), radial-gradient(circle at 88% 76%, rgba(0,107,95,0.15), transparent 42%), linear-gradient(125deg, #f4f8ff 0%, #ffffff 48%, #eef9f5 100%)',
        }}
      ></div>
      <div className="auth-float-slow pointer-events-none absolute -left-16 top-14 h-72 w-72 rounded-full bg-primary-container/25 blur-3xl"></div>
      <div className="auth-float-fast pointer-events-none absolute right-[4%] top-[22%] h-80 w-80 rounded-full bg-secondary-container/25 blur-3xl"></div>

      <div className="relative flex min-h-screen">
        <Navigation />
        <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
          <Header />
          <main className="relative flex-1 overflow-y-auto px-4 pb-5 pt-24 md:px-6 md:pt-6 lg:px-8 lg:pb-8">
            <div className="mx-auto min-h-full w-full max-w-[1500px] rounded-[30px] border border-white/70 bg-white/74 p-4 shadow-[0_44px_86px_-48px_rgba(0,61,109,0.48)] backdrop-blur-xl md:p-6 lg:p-7">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
