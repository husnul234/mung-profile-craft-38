import { AdminLayout } from '@/components/admin/AdminLayout';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const AdminAnalyticsDetails = () => {
  const { data: views } = useQuery({
    queryKey: ['analytics-views-all'],
    queryFn: async () => {
      const { data } = await supabase
        .from('analytics_views')
        .select('*')
        .order('viewed_at', { ascending: false });
      return data || [];
    },
  });

  const { data: clicks } = useQuery({
    queryKey: ['analytics-clicks-all'],
    queryFn: async () => {
      const { data } = await supabase
        .from('analytics_clicks')
        .select('*')
        .order('clicked_at', { ascending: false });
      return data || [];
    },
  });

  return (
    <AdminLayout title="Analytics Details">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Views</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 max-h-80 overflow-y-auto text-sm">
              {views?.map((item) => (
                <li key={item.id} className="border rounded-md px-3 py-2 flex flex-col">
                  <span className="font-medium">{item.section_name}</span>
                  <span className="text-xs text-muted-foreground">{item.item_title}</span>
                  <span className="text-[10px] text-muted-foreground mt-1">{item.viewed_at}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Clicks</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 max-h-80 overflow-y-auto text-sm">
              {clicks?.map((item) => (
                <li key={item.id} className="border rounded-md px-3 py-2 flex flex-col">
                  <span className="font-medium">{item.section_name}</span>
                  <span className="text-xs text-muted-foreground">{item.item_title}</span>
                  <span className="text-[10px] text-muted-foreground mt-1">{item.clicked_at}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminAnalyticsDetails;
