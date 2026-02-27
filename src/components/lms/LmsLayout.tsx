import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLmsAuth } from '@/hooks/useLmsAuth';
import { Button } from '@/components/ui/button';
import { LogOut, User, GraduationCap } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export function LmsLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, logout } = useLmsAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/lms/login');
    }
  }, [loading, user, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto space-y-4">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate('/lms')}>
              <GraduationCap className="w-4 h-4 mr-1" />
              Kursus LMS
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground hidden sm:inline">
              <User className="w-3 h-3 inline mr-1" />
              {profile?.full_name || user.email}
            </span>
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
}
