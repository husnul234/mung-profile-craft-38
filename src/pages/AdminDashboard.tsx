import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { Eye, MousePointerClick, Clock, TrendingUp, Users, UserPlus, Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { format, subDays } from 'date-fns';

const chartConfig = {
  views: { label: 'Views', color: 'hsl(210, 80%, 55%)' },
  clicks: { label: 'Clicks', color: 'hsl(30, 90%, 55%)' },
};

const AdminDashboard = () => {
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
      const sevenDaysAgo = subDays(new Date(), 7);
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

  // 7-day trend data
  const { data: trendData } = useQuery({
    queryKey: ['analytics-trend-7d'],
    queryFn: async () => {
      const days: { date: string; views: number; clicks: number }[] = [];
      for (let i = 6; i >= 0; i--) {
        const dayStart = new Date();
        dayStart.setDate(dayStart.getDate() - i);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(dayStart);
        dayEnd.setHours(23, 59, 59, 999);

        days.push({
          date: format(dayStart, 'dd/MM'),
          views: 0,
          clicks: 0,
        });
      }

      const sevenDaysAgo = subDays(new Date(), 7);
      sevenDaysAgo.setHours(0, 0, 0, 0);

      const [{ data: views }, { data: clicks }] = await Promise.all([
        supabase
          .from('analytics_views')
          .select('viewed_at')
          .gte('viewed_at', sevenDaysAgo.toISOString()),
        supabase
          .from('analytics_clicks')
          .select('clicked_at')
          .gte('clicked_at', sevenDaysAgo.toISOString()),
      ]);

      views?.forEach(v => {
        if (!v.viewed_at) return;
        const key = format(new Date(v.viewed_at), 'dd/MM');
        const day = days.find(d => d.date === key);
        if (day) day.views++;
      });

      clicks?.forEach(c => {
        if (!c.clicked_at) return;
        const key = format(new Date(c.clicked_at), 'dd/MM');
        const day = days.find(d => d.date === key);
        if (day) day.clicks++;
      });

      return days;
    },
  });

  // Top content
  const { data: topContent } = useQuery({
    queryKey: ['analytics-top-content-7d'],
    queryFn: async () => {
      const sevenDaysAgo = subDays(new Date(), 7);
      const { data } = await supabase
        .from('analytics_clicks')
        .select('item_title, section_name')
        .gte('clicked_at', sevenDaysAgo.toISOString())
        .not('item_title', 'is', null);

      if (!data) return [];

      const counts: Record<string, { title: string; section: string; count: number }> = {};
      data.forEach(row => {
        const key = `${row.item_title}__${row.section_name}`;
        if (!counts[key]) {
          counts[key] = { title: row.item_title || '-', section: row.section_name, count: 0 };
        }
        counts[key].count++;
      });

      return Object.values(counts)
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);
    },
  });

  // Member stats
  const { data: memberStats } = useQuery({
    queryKey: ['admin-member-stats'],
    queryFn: async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [{ count: total }, { count: newToday }, { data: recent }] = await Promise.all([
        supabase.from('member_profiles').select('*', { count: 'exact', head: true }),
        supabase.from('member_profiles').select('*', { count: 'exact', head: true }).gte('created_at', today.toISOString()),
        supabase.from('member_profiles').select('full_name, created_at, tier').order('created_at', { ascending: false }).limit(5),
      ]);

      return { total: total || 0, newToday: newToday || 0, recent: recent || [] };
    },
  });

  const [isExporting, setIsExporting] = useState(false);

  const handleExportDatabase = async () => {
    setIsExporting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Sesi tidak ditemukan, silakan login ulang.');

      const res = await fetch(
        `https://${import.meta.env.VITE_SUPABASE_PROJECT_ID}.supabase.co/functions/v1/export-all-database`,
        { headers: { Authorization: `Bearer ${session.access_token}` } }
      );

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || 'Gagal mengunduh data.');
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `database-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success('Data database berhasil diunduh');
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <AdminLayout title="Admin Dashboard">
      <div className="space-y-8">
        <div className="flex justify-end">
          <Button onClick={handleExportDatabase} disabled={isExporting} variant="outline">
            {isExporting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}
            {isExporting ? 'Menyiapkan...' : 'Download All Database'}
          </Button>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Views Hari Ini</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{viewsToday ?? '-'}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Clicks Hari Ini</CardTitle>
              <MousePointerClick className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{clicksToday ?? '-'}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Unique Sessions (7d)</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{uniqueSessions ?? '-'}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Time Spent</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgTimeSpent ?? '-'}s</div>
            </CardContent>
          </Card>
        </div>

        {/* Trend Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tren Views & Clicks (7 Hari)</CardTitle>
          </CardHeader>
          <CardContent>
            {trendData && trendData.length > 0 ? (
              <ChartContainer config={chartConfig} className="h-[280px] w-full">
                <LineChart data={trendData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                  <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="views" stroke="var(--color-views)" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="clicks" stroke="var(--color-clicks)" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ChartContainer>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">Belum ada data analytics.</p>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Content */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Top Konten Diklik (7 Hari)</CardTitle>
            </CardHeader>
            <CardContent>
              {topContent && topContent.length > 0 ? (
                <div className="space-y-3">
                  {topContent.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <span className="text-sm font-bold text-muted-foreground w-5 text-right">{idx + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.title}</p>
                        <Badge variant="outline" className="text-xs mt-0.5">{item.section}</Badge>
                      </div>
                      <span className="text-sm font-semibold tabular-nums">{item.count}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">Belum ada data klik.</p>
              )}
            </CardContent>
          </Card>

          {/* Member Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Member</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border p-3 text-center">
                  <Users className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
                  <div className="text-2xl font-bold">{memberStats?.total ?? '-'}</div>
                  <p className="text-xs text-muted-foreground">Total Member</p>
                </div>
                <div className="rounded-lg border p-3 text-center">
                  <UserPlus className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
                  <div className="text-2xl font-bold">{memberStats?.newToday ?? '-'}</div>
                  <p className="text-xs text-muted-foreground">Baru Hari Ini</p>
                </div>
              </div>

              {memberStats?.recent && memberStats.recent.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Pendaftar Terbaru</p>
                  {memberStats.recent.map((m, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                      <span className="truncate">{m.full_name}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant="secondary" className="text-xs">{m.tier}</Badge>
                        <span className="text-xs text-muted-foreground">{format(new Date(m.created_at), 'dd/MM/yy')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center">Belum ada member.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
