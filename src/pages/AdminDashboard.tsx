import { useNavigate } from 'react-router-dom';
import { useAdmin } from '@/hooks/useAdmin';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, Eye, MousePointerClick, Clock, TrendingUp } from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, isAdmin, isLoading } = useAdmin();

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

  // Fetch analytics summary
  const { data: viewsToday } = useQuery({
    queryKey: ['analytics-views-today'],
    enabled: isAdmin,
    queryFn: async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const { count } = await supabase
        .from('analytics_views')
        .select('*', { count: 'exact', head: true })
        .gte('viewed_at', today.toISOString());
      
      return count || 0;
    },
  });

  const { data: clicksToday } = useQuery({
    queryKey: ['analytics-clicks-today'],
    enabled: isAdmin,
    queryFn: async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const { count } = await supabase
        .from('analytics_clicks')
        .select('*', { count: 'exact', head: true })
        .gte('clicked_at', today.toISOString());
      
      return count || 0;
    },
  });

  const { data: uniqueSessions } = useQuery({
    queryKey: ['analytics-sessions'],
    enabled: isAdmin,
    queryFn: async () => {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const { data } = await supabase
        .from('analytics_views')
        .select('session_id')
        .gte('viewed_at', sevenDaysAgo.toISOString());
      
      const uniqueSessionIds = new Set(data?.map(v => v.session_id) || []);
      return uniqueSessionIds.size;
    },
  });

  const { data: avgTimeSpent } = useQuery({
    queryKey: ['analytics-time-avg'],
    enabled: isAdmin,
    queryFn: async () => {
      const { data } = await supabase
        .from('analytics_time_spent')
        .select('time_seconds');
      
      if (!data || data.length === 0) return 0;
      
      const total = data.reduce((sum, item) => sum + item.time_seconds, 0);
      return Math.round(total / data.length);
    },
  });

  if (isLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>;
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <Button onClick={handleLogout} variant="outline">Logout</Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Views Hari Ini</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{viewsToday}</div>
              <p className="text-xs text-muted-foreground">Total page views</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Clicks Hari Ini</CardTitle>
              <MousePointerClick className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{clicksToday}</div>
              <p className="text-xs text-muted-foreground">Total clicks</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Unique Sessions (7d)</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{uniqueSessions}</div>
              <p className="text-xs text-muted-foreground">Last 7 days</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Time Spent</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgTimeSpent}s</div>
              <p className="text-xs text-muted-foreground">Per session</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="cursor-pointer hover:bg-accent" onClick={() => navigate('/admin/profile')}>
            <CardHeader>
              <CardTitle>Profile Settings</CardTitle>
              <CardDescription>Edit profile & social links</CardDescription>
            </CardHeader>
          </Card>

          <Card className="cursor-pointer hover:bg-accent" onClick={() => navigate('/admin/resources')}>
            <CardHeader>
              <CardTitle>Free Resources</CardTitle>
              <CardDescription>Manage free resources</CardDescription>
            </CardHeader>
          </Card>

          <Card className="cursor-pointer hover:bg-accent" onClick={() => navigate('/admin/products')}>
            <CardHeader>
              <CardTitle>Products</CardTitle>
              <CardDescription>Manage product carousel</CardDescription>
            </CardHeader>
          </Card>

          <Card className="cursor-pointer hover:bg-accent" onClick={() => navigate('/admin/workshops')}>
            <CardHeader>
              <CardTitle>Workshop & Training</CardTitle>
              <CardDescription>Manage workshop items</CardDescription>
            </CardHeader>
          </Card>

          <Card className="cursor-pointer hover:bg-accent" onClick={() => navigate('/admin/tools')}>
            <CardHeader>
              <CardTitle>Tools</CardTitle>
              <CardDescription>Manage PM & KBC tools</CardDescription>
            </CardHeader>
          </Card>

          <Card className="cursor-pointer hover:bg-accent" onClick={() => navigate('/admin/analytics')}>
            <CardHeader>
              <CardTitle>Analytics Details</CardTitle>
              <CardDescription>View detailed analytics</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
