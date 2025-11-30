import { ReactNode, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useAdmin } from '@/hooks/useAdmin';
import { toast } from 'sonner';
import { AdminSidebar } from './AdminSidebar';
import { ThemeSelector } from '@/components/ThemeSelector';
import { useTheme } from '@/hooks/useTheme';
import { Menu } from 'lucide-react';

interface AdminLayoutProps {
  title: string;
  children: ReactNode;
}

export const AdminLayout = ({ title, children }: AdminLayoutProps) => {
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
    <div className="min-h-screen bg-background flex">
      <AdminSidebar mobileOpen={mobileMenuOpen} setMobileOpen={setMobileMenuOpen} />
      <div className="flex-1 flex flex-col">
        <header className="border-b sticky top-0 bg-background z-10">
          <div className="px-3 md:px-4 py-3 md:py-4 flex justify-between items-center gap-2">
            <div className="flex items-center gap-2 md:gap-3 min-w-0 flex-1">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden shrink-0"
                onClick={() => setMobileMenuOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>
              <h1 className="text-lg md:text-2xl font-bold truncate">{title}</h1>
            </div>
            <div className="flex items-center gap-1 md:gap-2 shrink-0">
              <div className="hidden sm:block">
                <ThemeSelector currentTheme={theme} onThemeChange={setTheme} />
              </div>
              <Button onClick={handleLogout} variant="outline" size="sm" className="md:h-10">
                <span className="hidden sm:inline">Logout</span>
                <span className="sm:hidden">Exit</span>
              </Button>
            </div>
          </div>
        </header>
        <main className="px-3 md:px-4 py-4 md:py-6 w-full mx-auto">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
