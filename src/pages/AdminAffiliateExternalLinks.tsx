import React, { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAffiliateExternalLinksAdmin, AffiliateExternalLink } from '@/hooks/useAffiliateExternalLinks';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Pencil, Trash2, ExternalLink } from 'lucide-react';

type FormState = {
  id?: string;
  label: string;
  url: string;
  description: string;
  icon: string;
  order_index: number;
  is_active: boolean;
};

const empty: FormState = { label: '', url: '', description: '', icon: '', order_index: 0, is_active: true };

export default function AdminAffiliateExternalLinks() {
  const { data, isLoading, create, update, remove } = useAffiliateExternalLinksAdmin();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(empty);

  const openNew = () => { setForm({ ...empty, order_index: (data?.length ?? 0) }); setOpen(true); };
  const openEdit = (l: AffiliateExternalLink) => {
    setForm({
      id: l.id, label: l.label, url: l.url,
      description: l.description ?? '', icon: l.icon ?? '',
      order_index: l.order_index, is_active: l.is_active,
    });
    setOpen(true);
  };

  const save = () => {
    if (!form.label.trim() || !form.url.trim()) return;
    if (!/^https?:\/\//i.test(form.url)) {
      alert('URL harus diawali http:// atau https://');
      return;
    }
    const payload = {
      label: form.label.trim(),
      url: form.url.trim(),
      description: form.description.trim() || null,
      icon: form.icon.trim() || null,
      order_index: form.order_index,
      is_active: form.is_active,
    };
    if (form.id) {
      update.mutate({ id: form.id, ...payload }, { onSuccess: () => setOpen(false) });
    } else {
      create.mutate(payload, { onSuccess: () => setOpen(false) });
    }
  };

  return (
    <AdminLayout title="Link Eksternal Affiliate">
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-muted-foreground">Kelola tombol link eksternal yang muncul di halaman Affiliate member.</p>
        <Button onClick={openNew} size="sm"><Plus className="w-4 h-4 mr-1" /> Tambah Link</Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Memuat...</p>
      ) : !data?.length ? (
        <Card><CardContent className="py-8 text-center text-sm text-muted-foreground">Belum ada link.</CardContent></Card>
      ) : (
        <div className="space-y-2">
          {data.map(l => (
            <Card key={l.id}>
              <CardContent className="p-3 flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium break-all">{l.label}</p>
                    {!l.is_active && <Badge variant="secondary" className="text-xs">Nonaktif</Badge>}
                    <Badge variant="outline" className="text-xs">#{l.order_index}</Badge>
                  </div>
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary inline-flex items-center gap-1 break-all">
                    <ExternalLink className="w-3 h-3 shrink-0" /> {l.url}
                  </a>
                  {l.description && <p className="text-xs text-muted-foreground mt-1">{l.description}</p>}
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(l)}><Pencil className="w-4 h-4" /></Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => { if (confirm('Hapus link ini?')) remove.mutate(l.id); }}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{form.id ? 'Edit Link' : 'Tambah Link'}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Label *</Label>
              <Input value={form.label} maxLength={100} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} placeholder="Dashboard Afiliasi Saya" />
            </div>
            <div>
              <Label>URL *</Label>
              <Input value={form.url} maxLength={500} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} placeholder="https://..." />
            </div>
            <div>
              <Label>Deskripsi (opsional)</Label>
              <Textarea value={form.description} maxLength={300} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Urutan</Label>
                <Input type="number" value={form.order_index} onChange={e => setForm(f => ({ ...f, order_index: parseInt(e.target.value) || 0 }))} />
              </div>
              <div className="flex items-end gap-2">
                <Switch checked={form.is_active} onCheckedChange={v => setForm(f => ({ ...f, is_active: v }))} />
                <Label>Aktif</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Batal</Button>
            <Button onClick={save} disabled={create.isPending || update.isPending}>Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
