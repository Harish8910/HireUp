import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';

interface ProtectedRouteProps {
  requiredRole: UserRole;
  children: React.ReactNode;
}

export function ProtectedRoute({ requiredRole, children }: ProtectedRouteProps) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-500">
        Verifying session...
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    const loginPath = requiredRole === 'RECRUITER' ? '/recruiter/login' : '/candidate/login';
    return <Navigate to={loginPath} state={{ from: location.pathname }} replace />;
  }

  if (user.role !== requiredRole) {
    const redirectPath = user.role === 'RECRUITER' ? '/recruiter/dashboard' : '/candidate/ats-check';
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
}
