import React, { ReactNode, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAdmin } from '@/hooks/useAdmin';
import { logSecurityEvent } from '@/lib/securityLogger';

interface AdminRouteProps {
  children: ReactNode;
}

/**
 * Route Guard untuk area Administrator - OWASP A01 (Broken Access Control)
 * Menerapkan prinsip "Deny by Default" di tingkat router.
 * Memblokir rendering komponen dan pemanggilan query sebelum otentikasi terverifikasi.
 */
export const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const { user, isAdmin, isLoading } = useAdmin();
  const location = useLocation();

  useEffect(() => {
    if (!isLoading && (!user || !isAdmin)) {
      logSecurityEvent({
        type: 'ACCESS_DENIED_ROUTE',
        message: 'Akses rute admin ditolak (tidak berwenang / belum login)',
        context: {
          path: location.pathname,
          userId: user?.id,
        },
      });
    }
  }, [isLoading, user, isAdmin, location.pathname]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
