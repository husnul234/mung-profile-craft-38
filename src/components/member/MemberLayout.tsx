import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { Button } from '@/components/ui/button';
import { TierBadge } from './TierBadge';
import { LogOut, User, LayoutDashboard, Share2, Gift, Menu, GraduationCap } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { SocialProofNotification } from '@/components/SocialProofNotification';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';

const navItems = [
  { label: 'Member Area', icon: LayoutDashboard, path: '/member/dashboard' },
  { label: 'Affiliate', icon: Share2, path: '/member/affiliate' },
  { label: 'Bonus', icon: Gift, path: '/member/bonus' },
  { label: 'Sesi Privat', icon: GraduationCap, path: '/member/private-class' },
];

export function MemberLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, logout } = useMemberAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          {/* Mobile: hamburger + title */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="md:hidden h-8 w-8" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-5 h-5" />
            </Button>
            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <Button
                  key={item.path}
                  variant={isActive(item.path) ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => navigate(item.path)}
                >
                  <item.icon className="w-4 h-4 mr-1" />
                  {item.label}
                </Button>
              ))}
              {profile && <TierBadge tier={profile.tier as 'free' | 'premium' | 'vip'} />}
            </nav>
            {/* Mobile: tier badge */}
            <span className="md:hidden">
              {profile && <TierBadge tier={profile.tier as 'free' | 'premium' | 'vip'} />}
            </span>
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

      {/* Mobile sidebar */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="w-64 p-0">
          <SheetHeader className="p-4 border-b">
            <SheetTitle className="text-left text-base">Menu Member</SheetTitle>
          </SheetHeader>
          <div className="p-4 space-y-1">
            {/* User info */}
            <div className="flex items-center gap-2 mb-4 pb-3 border-b">
              <User className="w-4 h-4 text-muted-foreground" />
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{profile?.full_name || user.email}</p>
                {profile && <TierBadge tier={profile.tier as 'free' | 'premium' | 'vip'} />}
              </div>
            </div>
            {/* Nav links */}
            {navItems.map((item) => (
              <Button
                key={item.path}
                variant={isActive(item.path) ? 'secondary' : 'ghost'}
                className="w-full justify-start"
                size="sm"
                onClick={() => { navigate(item.path); setSidebarOpen(false); }}
              >
                <item.icon className="w-4 h-4 mr-2" />
                {item.label}
              </Button>
            ))}
          </div>
          <div className="absolute bottom-4 left-4 right-4">
            <Button variant="outline" size="sm" className="w-full" onClick={() => { logout(); setSidebarOpen(false); }}>
              <LogOut className="w-4 h-4 mr-2" />
              Keluar
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        {children}
      </main>
      <SocialProofNotification context="member" />
    </div>
  );
}
