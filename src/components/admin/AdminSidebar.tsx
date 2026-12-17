import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, User2, Gift, ShoppingBag, Presentation, Wrench, BarChart3, Bell, Zap, Youtube, Users, Package, BookOpen, AppWindow, Sparkles, FolderOpen, Briefcase, GraduationCap, Settings, Link, ArrowRightLeft, Banknote, Megaphone, Trophy, CalendarDays, UserCheck, ExternalLink, KeyRound, ListChecks, Bot, FileCode, Github, ShoppingCart, CreditCard, Ticket, Lock } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';

const sidebarGroups = [
  {
    label: 'UMUM',
    items: [
      { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
      { label: 'Profile Settings', path: '/admin/profile', icon: User2 },
      { label: 'Pengumuman', path: '/admin/announcements', icon: Bell },
    ],
  },
  {
    label: 'KONTEN',
    items: [
      { label: 'Services, CTA & Jasa', path: '/admin/services', icon: Zap },
      { label: 'Free Resources', path: '/admin/resources', icon: Gift },
      { label: 'Products', path: '/admin/products', icon: ShoppingBag },
      { label: 'Workshop & Kelas', path: '/admin/workshops', icon: Presentation },
      { label: 'Tutorials', path: '/admin/tutorials', icon: Youtube },
      { label: 'Bank Prompt', path: '/admin/prompts', icon: BookOpen },
      { label: 'AI Skills', path: '/admin/ai-skills', icon: Bot },
      { label: 'Apps', path: '/admin/free-apps', icon: AppWindow },
      { label: 'GitHub Repos', path: '/admin/github-repos', icon: Github },
      { label: 'Others', path: '/admin/other-resources', icon: FolderOpen },
      { label: 'Portfolio', path: '/admin/portfolios', icon: Briefcase },
      { label: 'Social Proof', path: '/admin/social-proof', icon: Megaphone },
      { label: 'Social Locker (Follow)', path: '/admin/social-locker', icon: Lock },
    ],
  },
  {
    label: 'TOOLS & MEDIA',
    items: [
      { label: 'Tools', path: '/admin/tools', icon: Wrench },
    ],
  },
  {
    label: 'MEMBER & PROMOSI',
    items: [
      { label: 'Members', path: '/admin/members', icon: Users },
      { label: 'LMS / Kursus', path: '/admin/lms', icon: GraduationCap },
      { label: 'Sesi Privat', path: '/admin/private-classes', icon: CalendarDays },
      { label: 'Materi Promosi', path: '/admin/promo-materials', icon: Package },
      { label: 'Paket Tools AI', path: '/admin/packages', icon: Package },
      { label: 'Bonus Member', path: '/admin/bonuses', icon: Gift },
      { label: 'HTML Pages', path: '/admin/html-pages', icon: FileCode },
      { label: 'Batas HTML Pages', path: '/admin/html-page-limits', icon: FileCode },
      { label: 'Langganan', path: '/admin/subscriptions', icon: Banknote },
    ],
  },
  {
    label: 'TRANSAKSI & TOKO',
    items: [
      { label: 'Pesanan & Transaksi', path: '/admin/orders', icon: ShoppingCart },
      { label: 'Kupon & Voucher', path: '/admin/coupons', icon: Ticket },
      { label: 'Rekening & Pembayaran', path: '/admin/payment-settings', icon: CreditCard },
    ],
  },
  {
    label: 'AFFILIATE',
    items: [
      { label: 'Pengaturan', path: '/admin/affiliate-settings', icon: Settings },
      { label: 'Daftar Affiliate', path: '/admin/affiliates', icon: Link },
      { label: 'Konversi', path: '/admin/affiliate-conversions', icon: ArrowRightLeft },
      { label: 'Kontes', path: '/admin/affiliate-contests', icon: Trophy },
      { label: 'Pembayaran', path: '/admin/affiliate-payouts', icon: Banknote },
      { label: 'Link Eksternal', path: '/admin/affiliate-external-links', icon: ExternalLink },
    ],
  },
  {
    label: 'OTOMATISASI',
    items: [
      { label: 'Gemini API Keys', path: '/admin/gemini-api-keys', icon: KeyRound },
      { label: 'Auto-Prompt Topik & Log', path: '/admin/auto-prompt-topics', icon: ListChecks },
    ],
  },
  {
    label: 'ANALYTICS',
    items: [
      { label: 'Analytics Details', path: '/admin/analytics', icon: BarChart3 },
    ],
  },
];

const NavItems = ({ onItemClick }: { onItemClick?: () => void }) => {
  const location = useLocation();

  return (
    <>
      {sidebarGroups.map((group, groupIndex) => (
        <div key={group.label} className={groupIndex > 0 ? 'mt-4' : ''}>
          <p className="px-3 py-1.5 text-[10px] font-semibold tracking-wider text-muted-foreground/60 uppercase">
            {group.label}
          </p>
          {group.items.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onItemClick}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                  isActive
                    ? 'bg-accent text-accent-foreground font-medium'
                    : 'text-muted-foreground hover:bg-accent/40 hover:text-foreground'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      ))}
    </>
  );
};

export const AdminSidebar = ({ mobileOpen, setMobileOpen }: { mobileOpen?: boolean; setMobileOpen?: (open: boolean) => void }) => {
  return (
    <>
      <aside className="w-64 border-r bg-background sticky top-0 h-screen hidden md:flex flex-col shrink-0">
        <div className="px-4 py-4 border-b">
          <h2 className="text-lg font-semibold tracking-tight">Admin Menu</h2>
        </div>
        <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
          <NavItems />
        </nav>
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[80vw] max-w-xs p-0 flex flex-col h-full">
          <SheetHeader className="px-4 py-4 border-b shrink-0 text-left">
            <SheetTitle className="text-base font-bold">Admin Menu</SheetTitle>
          </SheetHeader>
          <nav className="flex-1 overflow-y-auto min-h-0 px-2 py-4 space-y-1">
            <NavItems onItemClick={() => setMobileOpen?.(false)} />
          </nav>
        </SheetContent>
      </Sheet>
    </>
  );
};
