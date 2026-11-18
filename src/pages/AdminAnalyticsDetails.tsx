import { AdminLayout } from '@/components/admin/AdminLayout';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Eye, MousePointerClick, Users, Smartphone, Monitor, Globe } from 'lucide-react';

const AdminAnalyticsDetails = () => {
  const [days, setDays] = useState(7);
  const since = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString();
  }, [days]);

  const { data: views } = useQuery({
    queryKey: ['analytics-views-all', since],
    queryFn: async () => {
      const { data } = await supabase
        .from('analytics_views')
        .select('*')
        .gte('viewed_at', since)
        .order('viewed_at', { ascending: false });
      return data || [];
    },
  });

  const { data: clicks } = useQuery({
    queryKey: ['analytics-clicks-all', since],
    queryFn: async () => {
      const { data } = await supabase
        .from('analytics_clicks')
        .select('*')
        .gte('clicked_at', since)
        .order('clicked_at', { ascending: false });
      return data || [];
    },
  });

  // Summary stats
  const totalViews = views?.length || 0;
  const totalClicks = clicks?.length || 0;
  const uniqueSessions = useMemo(() => {
    const sessions = new Set<string>();
    views?.forEach(v => sessions.add(v.session_id));
    clicks?.forEach(c => sessions.add(c.session_id));
    return sessions.size;
  }, [views, clicks]);

  // Top clicked items
  const topClicked = useMemo(() => {
    const map: Record<string, { title: string; section: string; count: number }> = {};
    clicks?.forEach(c => {
      const key = `${c.section_name}::${c.item_title || 'unknown'}`;
      if (!map[key]) map[key] = { title: c.item_title || '-', section: c.section_name, count: 0 };
      map[key].count++;
    });
    return Object.values(map).sort((a, b) => b.count - a.count).slice(0, 10);
  }, [clicks]);

  // Views per section (exclude main_page)
  const viewsBySection = useMemo(() => {
    const map: Record<string, number> = {};
    views?.forEach(v => {
      if (v.section_name === 'main_page') return;
      map[v.section_name] = (map[v.section_name] || 0) + 1;
    });
    return Object.entries(map)
      .map(([name, count]) => ({ name: name.replace('_section', '').replace('_', ' '), count }))
      .sort((a, b) => b.count - a.count);
  }, [views]);

  // Device breakdown
  const deviceStats = useMemo(() => {
    let mobile = 0, desktop = 0;
    views?.forEach((v: any) => {
      const ua = v.user_agent || '';
      if (/mobile|android|iphone|ipad/i.test(ua)) mobile++;
      else if (ua) desktop++;
    });
    const total = mobile + desktop || 1;
    return { mobile, desktop, mobilePercent: Math.round((mobile / total) * 100) };
  }, [views]);

  // Traffic sources
  const topReferrers = useMemo(() => {
    const map: Record<string, number> = {};
    views?.forEach((v: any) => {
      const ref = v.referrer;
      if (!ref) return;
      try {
        const host = ref ? new URL(ref).hostname : 'direct';
        map[host] = (map[host] || 0) + 1;
      } catch {
        map[ref] = (map[ref] || 0) + 1;
      }
    });
    return Object.entries(map).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [views]);

  // Daily chart data
  const dailyChart = useMemo(() => {
    const map: Record<string, { views: number; clicks: number }> = {};
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      map[key] = { views: 0, clicks: 0 };
    }
    views?.forEach(v => {
      const key = (v.viewed_at || '').slice(0, 10);
      if (map[key]) map[key].views++;
    });
    clicks?.forEach(c => {
      const key = (c.clicked_at || '').slice(0, 10);
      if (map[key]) map[key].clicks++;
    });
    return Object.entries(map).map(([date, val]) => ({ date: date.slice(5), ...val }));
  }, [views, clicks, days]);

  return (
    <AdminLayout title="Analytics Dashboard">
      <div className="space-y-6">
        {/* Date filter */}
        <div className="flex gap-2">
          {[7, 14, 30].map(d => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${days === d ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
            >
              {d} hari
            </button>
          ))}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <Eye className="w-7 h-7 sm:w-8 sm:h-8 text-blue-500 shrink-0" />
              <div className="min-w-0">
                <p className="text-xl sm:text-2xl font-bold">{totalViews}</p>
                <p className="text-xs text-muted-foreground">Total Views</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <MousePointerClick className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-500 shrink-0" />
              <div className="min-w-0">
                <p className="text-xl sm:text-2xl font-bold">{totalClicks}</p>
                <p className="text-xs text-muted-foreground">Total Clicks</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <Users className="w-7 h-7 sm:w-8 sm:h-8 text-amber-500 shrink-0" />
              <div className="min-w-0">
                <p className="text-xl sm:text-2xl font-bold">{uniqueSessions}</p>
                <p className="text-xs text-muted-foreground">Unique Sessions</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Daily Trend Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Trend Harian</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={dailyChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip />
                <Bar dataKey="views" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Views" />
                <Bar dataKey="clicks" fill="hsl(142 76% 36%)" radius={[4, 4, 0, 0]} name="Clicks" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Clicked Items */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Top Clicked Items</CardTitle>
            </CardHeader>
            <CardContent>
              {topClicked.length === 0 ? (
                <p className="text-sm text-muted-foreground">Belum ada data klik.</p>
              ) : (
                <ul className="space-y-2">
                  {topClicked.map((item, i) => (
                    <li key={i} className="flex items-center justify-between text-sm border-b border-border/50 pb-1.5">
                      <div>
                        <span className="font-medium">{item.title}</span>
                        <span className="text-xs text-muted-foreground ml-2">{item.section}</span>
                      </div>
                      <span className="font-bold text-primary">{item.count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Views per Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Views per Section</CardTitle>
            </CardHeader>
            <CardContent>
              {viewsBySection.length === 0 ? (
                <p className="text-sm text-muted-foreground">Belum ada data.</p>
              ) : (
                <ul className="space-y-2">
                  {viewsBySection.map((s, i) => (
                    <li key={i} className="flex items-center justify-between text-sm">
                      <span className="capitalize">{s.name}</span>
                      <span className="font-bold">{s.count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Device Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Device Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="text-lg font-bold">{deviceStats.mobilePercent}%</p>
                    <p className="text-xs text-muted-foreground">Mobile ({deviceStats.mobile})</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Monitor className="w-5 h-5 text-purple-500" />
                  <div>
                    <p className="text-lg font-bold">{100 - deviceStats.mobilePercent}%</p>
                    <p className="text-xs text-muted-foreground">Desktop ({deviceStats.desktop})</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Traffic Sources */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Globe className="w-4 h-4" /> Traffic Sources
              </CardTitle>
            </CardHeader>
            <CardContent>
              {topReferrers.length === 0 ? (
                <p className="text-sm text-muted-foreground">Belum ada data referrer.</p>
              ) : (
                <ul className="space-y-2">
                  {topReferrers.map((r, i) => (
                    <li key={i} className="flex items-center justify-between text-sm">
                      <span className="truncate">{r.name}</span>
                      <span className="font-bold">{r.count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminAnalyticsDetails;
