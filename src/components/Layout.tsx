import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navigation from './Navigation';
import Header from './Header';

export const ProtectedRoute = ({ allowedRoles }: { allowedRoles?: Array<'patient' | 'doctor' | 'admin'> }) => {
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
  if (allowedRoles && userRole && !allowedRoles.includes(userRole)) return <Navigate to="/" replace />; // fallback

  return (
    <div className="flex h-screen bg-background overflow-hidden selection:bg-primary-container selection:text-on-primary-container">
      <Navigation />
      <div className="flex-1 flex flex-col h-full relative overflow-y-auto custom-scrollbar">
         <Header />
         <main className="flex-1 p-6 md:p-8 relative">
           {/* Ambient background decoration */}
           <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-secondary-container/10 blur-[100px] rounded-full pointer-events-none -z-10"></div>
           <Outlet />
         </main>
      </div>
    </div>
  );
};
