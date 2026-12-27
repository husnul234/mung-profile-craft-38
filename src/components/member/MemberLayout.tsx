import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, NavLink } from 'react-router-dom';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { useAdmin } from '@/hooks/useAdmin';
import { Button } from '@/components/ui/button';
import { TierBadge } from './TierBadge';
import { LogOut, User, LayoutDashboard, Share2, Gift, GraduationCap, Package, FileCode, BookOpen, Sparkles, AppWindow, FolderOpen, Video, CreditCard, Github, Bot, Shield, ShieldCheck, Settings, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { SubscriptionBanner } from './SubscriptionBanner';
import { Skeleton } from '@/components/ui/skeleton';
import { SocialProofNotification } from '@/components/SocialProofNotification';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar,
} from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

const groups = [
  {
    label: 'Menu Utama',
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, path: '/member/dashboard' },
      { label: 'Paket Saya', icon: Package, path: '/member/packages' },
      { label: 'Kursus Saya', icon: GraduationCap, path: '/member/lms' },
      { label: 'Materi Promosi', icon: Package, path: '/member/promo-materials' },
      { label: 'Sesi Privat', icon: GraduationCap, path: '/member/private-class' },
      { label: 'HTML Pages', icon: FileCode, path: '/member/pages' },
    ],
  },
  {
    label: 'Sumber Belajar',
    items: [
      { label: 'Bank Prompt', icon: BookOpen, path: '/bank-prompt' },
      { label: 'Tutorial', icon: Video, path: '/tutorials' },
      { label: 'AI Skills', icon: Bot, path: '/ai-skills' },
      { label: 'Free Apps', icon: AppWindow, path: '/free-apps' },
      { label: 'GitHub Repos', icon: Github, path: '/github-repos' },
      { label: 'Others', icon: FolderOpen, path: '/other-resources' },
    ],
  },
  {
    label: 'Promosi',
    items: [
      { label: 'Affiliate', icon: Share2, path: '/member/affiliate' },
      { label: 'Bonus', icon: Gift, path: '/member/bonus' },
    ],
  },
  {
    label: 'Akun',
    items: [
      { label: 'Langganan Saya', icon: CreditCard, path: '/member/subscription' },
      { label: 'Pengaturan Akun', icon: Settings, path: '/member/settings' },
    ],
  },
];

function MemberSidebar({ isAdmin }: { isAdmin: boolean }) {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        {isAdmin && (
          <SidebarGroup className="bg-primary/5 rounded-lg mx-2 mt-2 mb-1 border border-primary/20">
            {!collapsed && <SidebarGroupLabel className="text-primary font-bold text-xs uppercase tracking-wider">Akses Admin</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild tooltip="Panel Admin" className="text-primary hover:text-primary hover:bg-primary/10 font-semibold">
                    <NavLink to="/admin/dashboard" className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 shrink-0 text-primary" />
                      {!collapsed && <span>Panel Admin</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
        {groups.map(group => (
          <SidebarGroup key={group.label}>
            {!collapsed && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map(item => (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton asChild isActive={isActive(item.path)} tooltip={item.label}>
                      <NavLink to={item.path} end className={cn('flex items-center gap-2')}>
                        <item.icon className="w-4 h-4 shrink-0" />
                        {!collapsed && <span>{item.label}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}

export function MemberLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, logout } = useMemberAuth();
  const { isAdmin } = useAdmin();
  const navigate = useNavigate();
  // Sidebar bisa diciutkan jadi ikon saja (seperti ModulAjar Online);
  // pilihan member tersimpan dan dibaca lagi saat halaman dibuka.
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('member-sidebar-open');
      if (saved !== null) return saved === 'true';
    } catch { /* abaikan */ }
    return !document.cookie.includes('sidebar:state=false');
  });
  const handleSidebarOpenChange = (open: boolean) => {
    setSidebarOpen(open);
    try { window.localStorage.setItem('member-sidebar-open', String(open)); } catch { /* abaikan */ }
  };

  useEffect(() => {
    if (!loading && !user) navigate('/member/login');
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
    <SidebarProvider open={sidebarOpen} onOpenChange={handleSidebarOpenChange}>
      <div className="min-h-screen flex w-full bg-background">
        <MemberSidebar isAdmin={isAdmin} />
        <button
          type="button"
          onClick={() => handleSidebarOpenChange(!sidebarOpen)}
          aria-label={sidebarOpen ? 'Ciutkan menu samping' : 'Lebarkan menu samping'}
          title={sidebarOpen ? 'Ciutkan menu' : 'Lebarkan menu'}
          className={cn(
            'fixed top-16 z-50 hidden md:flex h-7 w-7 -translate-x-1/2 items-center justify-center rounded-full border bg-card text-muted-foreground shadow-sm transition-[left] duration-200 hover:text-foreground',
            sidebarOpen ? 'left-64' : 'left-12',
          )}
        >
          {sidebarOpen ? <ChevronsLeft className="w-4 h-4" /> : <ChevronsRight className="w-4 h-4" />}
        </button>
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 border-b bg-card sticky top-0 z-40 flex items-center justify-between px-3 gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <SidebarTrigger className="md:hidden" />
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSidebarOpenChange(!sidebarOpen)}
                aria-label={sidebarOpen ? 'Ciutkan menu samping' : 'Lebarkan menu samping'}
                aria-expanded={sidebarOpen}
                title={sidebarOpen ? 'Ciutkan menu samping (Ctrl+B)' : 'Lebarkan menu samping (Ctrl+B)'}
                className="hidden md:inline-flex h-8 gap-1 px-2 text-xs font-medium"
              >
                {sidebarOpen ? <ChevronsLeft className="w-4 h-4" /> : <ChevronsRight className="w-4 h-4" />}
                {sidebarOpen ? 'Ciutkan menu' : 'Lebarkan menu'}
              </Button>
              {profile && <TierBadge tier={profile.tier as 'free' | 'premium' | 'vip'} />}
            </div>
            <div className="flex items-center gap-2 min-w-0">
              {isAdmin && (
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => navigate('/admin/dashboard')}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold gap-1.5 h-8 shadow-sm"
                  title="Kembali ke Panel Administrator"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Panel Admin</span>
                </Button>
              )}
              <span className="text-sm text-muted-foreground hidden sm:inline truncate max-w-[200px]">
                <User className="w-3 h-3 inline mr-1" />
                {profile?.full_name || user.email}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/member/settings')}
                title="Pengaturan Akun & Ganti Password"
                className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
              >
                <Settings className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={logout} title="Keluar">
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </header>
          <main className="flex-1 px-4 py-6">
            <div className={cn("mx-auto w-full transition-[max-width] duration-200", sidebarOpen ? "max-w-5xl" : "max-w-[1400px]")}>
              {profile && (
                <SubscriptionBanner
                  tier={profile.tier}
                  expiresAt={(profile as any).subscription_expires_at ?? null}
                  status={(profile as any).subscription_status ?? null}
                />
              )}
              {children}
            </div>
          </main>
          <SocialProofNotification context="member" />
        </div>
      </div>
    </SidebarProvider>
  );
}
