import { ReactNode, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useAdmin } from '@/hooks/useAdmin';
import { toast } from 'sonner';
import { AdminSidebar } from './AdminSidebar';
import { AdminOrderNotifications } from './AdminOrderNotifications';
import { useTheme } from '@/hooks/useTheme';
import { Menu } from 'lucide-react';

interface AdminLayoutProps {
  title?: string;
  children: ReactNode;
}

export const AdminLayout = ({ title = 'Admin Panel', children }: AdminLayoutProps) => {
  const navigate = useNavigate();
  const { user, isAdmin, isLoading } = useAdmin();
  const { theme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && (!user || !isAdmin)) {
      navigate('/admin/login');
    }
  }, [user, isAdmin, isLoading, navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success('Logout berhasil');
    navigate('/admin/login');
  };

  if (isLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>;
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex w-full overflow-x-clip">
      <AdminSidebar mobileOpen={mobileMenuOpen} setMobileOpen={setMobileMenuOpen} />
      <div className="flex-1 flex flex-col min-w-0 w-full overflow-x-clip">
        <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-20">
          <div className="px-3 sm:px-4 md:px-6 py-2.5 md:py-3.5 flex justify-between items-center gap-2">
            <div className="flex items-center gap-2 md:gap-3 min-w-0 flex-1">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden shrink-0 h-9 w-9 -ml-1 text-muted-foreground hover:text-foreground"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Buka Menu Admin"
              >
                <Menu className="h-5 w-5" />
              </Button>
              <h1 className="text-base sm:text-lg md:text-xl font-bold truncate">{title}</h1>
            </div>
            <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
              <AdminOrderNotifications />
              <Button onClick={handleLogout} variant="outline" size="sm" className="h-8 md:h-9 text-xs sm:text-sm">
                <span className="hidden sm:inline">Logout</span>
                <span className="sm:hidden">Exit</span>
              </Button>
            </div>
          </div>
        </header>
        <main className="flex-1 px-3 sm:px-4 md:px-6 py-4 md:py-6 w-full mx-auto min-w-0 max-w-7xl">
          <div className="w-full min-w-0">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
