import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';

interface ProtectedRouteProps {
  requiredRole: UserRole;
  children: React.ReactNode;
}

export function ProtectedRoute({ requiredRole, children }: ProtectedRouteProps) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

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
