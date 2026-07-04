import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { FileCode, Save } from 'lucide-react';

type Tier = 'free' | 'premium' | 'vip';
interface LimitRow {
  tier: Tier;
  max_pages: number | null;
}

const TIER_META: Record<Tier, { label: string; color: string }> = {
  free: { label: 'FREE', color: 'bg-emerald-600' },
  premium: { label: 'PREMIUM', color: 'bg-blue-600' },
  vip: { label: 'VIP', color: 'bg-amber-600' },
};

export default function AdminHtmlPageLimits() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Record<Tier, { max_pages: string; unlimited: boolean }>>({
    free: { max_pages: '1', unlimited: false },
    premium: { max_pages: '5', unlimited: false },
    vip: { max_pages: '', unlimited: true },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<Tier | null>(null);

  const fetchLimits = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('html_page_tier_limits').select('*');
    if (error) {
      toast({ title: 'Gagal memuat', description: error.message, variant: 'destructive' });
    } else if (data) {
      const next = { ...rows };
      (data as LimitRow[]).forEach((r) => {
        next[r.tier] = {
          max_pages: r.max_pages?.toString() ?? '',
          unlimited: r.max_pages === null,
        };
      });
      setRows(next);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLimits();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async (tier: Tier) => {
    const row = rows[tier];
    let max: number | null = null;
    if (!row.unlimited) {
      const n = parseInt(row.max_pages, 10);
      if (isNaN(n) || n < 0) {
        toast({ title: 'Angka tidak valid', variant: 'destructive' });
        return;
      }
      max = n;
    }
    setSaving(tier);
    const { error } = await supabase
      .from('html_page_tier_limits')
      .update({ max_pages: max, updated_at: new Date().toISOString() })
      .eq('tier', tier);
    setSaving(null);
    if (error) {
      toast({ title: 'Gagal menyimpan', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: `Batas ${TIER_META[tier].label} disimpan` });
    }
  };

  return (
    <AdminLayout title="Batas HTML Pages">
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileCode className="w-6 h-6 text-primary" />
            Batas HTML Pages per Tier
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Atur berapa banyak halaman HTML yang bisa dibuat member berdasarkan tier. Aktifkan "Unlimited" untuk tanpa batas.
          </p>
        </div>

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : (
          <div className="grid gap-4">
            {(['free', 'premium', 'vip'] as Tier[]).map((tier) => {
              const row = rows[tier];
              const meta = TIER_META[tier];
              return (
                <Card key={tier}>
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2">
                      <Badge className={`${meta.color} hover:${meta.color}`}>{meta.label}</Badge>
                      <span className="text-base font-normal text-muted-foreground">Tier</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-sm">Unlimited</Label>
                        <p className="text-xs text-muted-foreground">Tanpa batas jumlah halaman</p>
                      </div>
                      <Switch
                        checked={row.unlimited}
                        onCheckedChange={(v) =>
                          setRows((prev) => ({ ...prev, [tier]: { ...prev[tier], unlimited: v } }))
                        }
                      />
                    </div>

                    {!row.unlimited && (
                      <div className="space-y-2">
                        <Label htmlFor={`max-${tier}`}>Maksimal halaman</Label>
                        <Input
                          id={`max-${tier}`}
                          type="number"
                          min={0}
                          value={row.max_pages}
                          onChange={(e) =>
                            setRows((prev) => ({
                              ...prev,
                              [tier]: { ...prev[tier], max_pages: e.target.value },
                            }))
                          }
                          placeholder="cth: 5"
                        />
                      </div>
                    )}

                    <div className="flex justify-end">
                      <Button onClick={() => save(tier)} disabled={saving === tier} size="sm">
                        <Save className="w-4 h-4 mr-2" />
                        {saving === tier ? 'Menyimpan...' : 'Simpan'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <Card className="border-dashed">
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground">
              💡 Perubahan berlaku langsung untuk pembuatan halaman baru. Halaman yang sudah ada tidak terhapus meskipun kuota dikurangi.
            </p>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
