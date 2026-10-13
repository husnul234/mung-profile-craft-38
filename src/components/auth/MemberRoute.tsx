import React, { ReactNode, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { logSecurityEvent } from '@/lib/securityLogger';

interface MemberRouteProps {
  children: ReactNode;
}

/**
 * Route Guard untuk area Member - OWASP A01 (Broken Access Control)
 * Menerapkan prinsip "Deny by Default" di tingkat router.
 */
export const MemberRoute: React.FC<MemberRouteProps> = ({ children }) => {
  const { user, loading } = useMemberAuth();
  const location = useLocation();

  useEffect(() => {
    if (!loading && !user) {
      logSecurityEvent({
        type: 'ACCESS_DENIED_ROUTE',
        message: 'Akses rute member ditolak (belum login)',
        context: {
          path: location.pathname,
        },
      });
    }
  }, [loading, user, location.pathname]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/member/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
