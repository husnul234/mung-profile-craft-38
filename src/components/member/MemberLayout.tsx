import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { Button } from '@/components/ui/button';
import { TierBadge } from './TierBadge';
import { LogOut, User, LayoutDashboard, Share2, Gift } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { SocialProofNotification } from '@/components/SocialProofNotification';

export function MemberLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, logout } = useMemberAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/member/login');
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
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate('/member/dashboard')}>
              <LayoutDashboard className="w-4 h-4 mr-1" />
              Member Area
            </Button>
            <Button variant="ghost" size="sm" onClick={() => navigate('/member/affiliate')}>
              <Share2 className="w-4 h-4 mr-1" />
              Affiliate
            </Button>
            <Button variant="ghost" size="sm" onClick={() => navigate('/member/bonus')}>
              <Gift className="w-4 h-4 mr-1" />
              Bonus
            </Button>
            {profile && <TierBadge tier={profile.tier as 'free' | 'premium' | 'vip'} />}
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

      {/* Content */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        {children}
      </main>
      <SocialProofNotification context="member" />
    </div>
  );
}
