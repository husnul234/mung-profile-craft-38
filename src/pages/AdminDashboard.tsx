import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { Eye, MousePointerClick, Clock, TrendingUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { AdminLayout } from '@/components/admin/AdminLayout';

const AdminDashboard = () => {
  const navigate = useNavigate();

  // Fetch analytics summary
  const { data: viewsToday } = useQuery({
    queryKey: ['analytics-views-today'],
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
    queryFn: async () => {
      const { data } = await supabase
        .from('analytics_time_spent')
        .select('time_seconds');
      
      if (!data || data.length === 0) return 0;
      
      const total = data.reduce((sum, item) => sum + item.time_seconds, 0);
      return Math.round(total / data.length);
    },
  });

  return (
    <AdminLayout title="Admin Dashboard">
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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

        {/* Analytics data is real-time from database */}
        <p className="text-sm text-muted-foreground mt-4">
          Data analytics di atas adalah data real-time dari database. Gunakan menu navigasi di sebelah kiri untuk mengelola konten.
        </p>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
