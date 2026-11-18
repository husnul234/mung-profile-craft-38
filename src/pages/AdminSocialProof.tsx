import React, { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useSocialProofSettings, SocialProofSettings } from '@/hooks/useSocialProof';
import { useQueryClient } from '@tanstack/react-query';
import { Save, Megaphone } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminSocialProof() {
  const { data: settings, isLoading } = useSocialProofSettings();
  const [form, setForm] = useState<Partial<SocialProofSettings>>({});
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (settings) {
      setForm({ ...settings });
    }
  }, [settings]);

  const handleSave = async () => {
    if (!settings?.id) return;
    setSaving(true);
    const { id, ...updateData } = form;
    const { error } = await supabase
      .from('social_proof_settings' as any)
      .update({
        ...updateData,
        names: form.names,
        products: form.products,
        updated_at: new Date().toISOString(),
      } as any)
      .eq('id', settings.id);

    setSaving(false);
    if (error) {
      toast({ title: 'Gagal menyimpan', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Pengaturan social proof disimpan!' });
      queryClient.invalidateQueries({ queryKey: ['social-proof-settings'] });
    }
  };

  if (isLoading) {
    return (
      <AdminLayout title="Social Proof">
        <div className="space-y-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-96 w-full" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Social Proof Notification">
      <div className="flex items-center gap-2 mb-6">
        <Megaphone className="w-5 h-5" />
        <h1 className="text-xl font-bold">Social Proof Notification</h1>
      </div>

      <div className="grid gap-6 max-w-2xl">
        {/* Toggle */}
        <Card>
          <CardHeader><CardTitle className="text-base">Status & Tampilan</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Aktif</Label>
              <Switch checked={form.is_active ?? false} onCheckedChange={v => setForm(f => ({ ...f, is_active: v }))} />
            </div>
            <div className="flex items-center justify-between">
              <Label>Tampil di Landing Page</Label>
              <Switch checked={form.show_on_landing ?? false} onCheckedChange={v => setForm(f => ({ ...f, show_on_landing: v }))} />
            </div>
            <div className="flex items-center justify-between">
              <Label>Tampil di Member Area</Label>
              <Switch checked={form.show_on_member ?? false} onCheckedChange={v => setForm(f => ({ ...f, show_on_member: v }))} />
            </div>
          </CardContent>
        </Card>

        {/* Template */}
        <Card>
          <CardHeader><CardTitle className="text-base">Template Pesan</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Template Judul</Label>
              <Input value={form.message_template ?? ''} onChange={e => setForm(f => ({ ...f, message_template: e.target.value }))} placeholder="{name} baru saja membeli {product} 🎉" />
              <p className="text-xs text-muted-foreground mt-1">Gunakan <code>{'{name}'}</code> dan <code>{'{product}'}</code> sebagai placeholder.</p>
            </div>
            <div>
              <Label>Deskripsi</Label>
              <Input value={form.description ?? ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Bergabunglah dengan komunitas pendidik inovatif!" />
            </div>
          </CardContent>
        </Card>

        {/* Names & Products */}
        <Card>
          <CardHeader><CardTitle className="text-base">Daftar Nama & Produk</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Daftar Nama (satu per baris)</Label>
              <Textarea
                rows={8}
                value={(form.names ?? []).join('\n')}
                onChange={e => setForm(f => ({ ...f, names: e.target.value.split('\n').filter(n => n.trim()) }))}
              />
            </div>
            <div>
              <Label>Daftar Produk (satu per baris)</Label>
              <Textarea
                rows={4}
                value={(form.products ?? []).join('\n')}
                onChange={e => setForm(f => ({ ...f, products: e.target.value.split('\n').filter(n => n.trim()) }))}
              />
            </div>
          </CardContent>
        </Card>

        {/* Timing */}
        <Card>
          <CardHeader><CardTitle className="text-base">Pengaturan Waktu</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Delay Awal (detik)</Label>
              <Input type="number" value={form.initial_delay_seconds ?? 10} onChange={e => setForm(f => ({ ...f, initial_delay_seconds: Number(e.target.value) }))} />
            </div>
            <div>
              <Label>Durasi Tampil (ms)</Label>
              <Input type="number" value={form.duration_ms ?? 4000} onChange={e => setForm(f => ({ ...f, duration_ms: Number(e.target.value) }))} />
            </div>
            <div>
              <Label>Interval Min (detik)</Label>
              <Input type="number" value={form.min_interval_seconds ?? 15} onChange={e => setForm(f => ({ ...f, min_interval_seconds: Number(e.target.value) }))} />
            </div>
            <div>
              <Label>Interval Max (detik)</Label>
              <Input type="number" value={form.max_interval_seconds ?? 45} onChange={e => setForm(f => ({ ...f, max_interval_seconds: Number(e.target.value) }))} />
            </div>
          </CardContent>
        </Card>

        <Button onClick={handleSave} disabled={saving} className="w-fit">
          <Save className="w-4 h-4 mr-1" /> {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </Button>
      </div>
    </AdminLayout>
  );
}
