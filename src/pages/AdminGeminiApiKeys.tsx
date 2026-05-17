import { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, KeyRound, CheckCircle2, AlertCircle, ExternalLink as ExtIcon, Loader2 } from 'lucide-react';
import {
  useGeminiApiKeys,
  useCreateGeminiApiKey,
  useUpdateGeminiApiKey,
  useDeleteGeminiApiKey,
  maskKey,
  testGeminiKey,
  type GeminiApiKey,
} from '@/hooks/useGeminiApiKeys';
import { toast } from 'sonner';

const AdminGeminiApiKeys = () => {
  const { data: keys, isLoading } = useGeminiApiKeys();
  const createMut = useCreateGeminiApiKey();
  const updateMut = useUpdateGeminiApiKey();
  const deleteMut = useDeleteGeminiApiKey();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<GeminiApiKey | null>(null);
  const [form, setForm] = useState({ label: '', api_key: '', is_active: true, order_index: 0 });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm({ label: '', api_key: '', is_active: true, order_index: (keys?.length ?? 0) });
    setDialogOpen(true);
  };

  const openEdit = (k: GeminiApiKey) => {
    setEditing(k);
    setForm({ label: k.label, api_key: k.api_key, is_active: k.is_active, order_index: k.order_index });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.label.trim() || !form.api_key.trim()) {
      toast.error('Label dan API Key wajib diisi');
      return;
    }
    try {
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, ...form });
        toast.success('API Key diperbarui');
      } else {
        await createMut.mutateAsync(form);
        toast.success('API Key ditambahkan');
      }
      setDialogOpen(false);
    } catch (e: any) {
      toast.error(e?.message || 'Gagal menyimpan');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteMut.mutateAsync(deleteId);
      toast.success('API Key dihapus');
    } catch (e: any) {
      toast.error(e?.message || 'Gagal menghapus');
    }
    setDeleteId(null);
  };

  const handleTest = async (k: GeminiApiKey) => {
    setTestingId(k.id);
    const r = await testGeminiKey(k.api_key);
    setTestingId(null);
    if (r.ok) {
      toast.success(`Key "${k.label}" valid ✓`);
      await updateMut.mutateAsync({ id: k.id, last_error: null, last_used_at: new Date().toISOString() });
    } else {
      toast.error(`Key "${k.label}" gagal: ${r.error}`);
      await updateMut.mutateAsync({ id: k.id, last_error: r.error || 'Test failed' });
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-4 max-w-3xl mx-auto px-2 py-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <KeyRound className="w-5 h-5" /> Gemini API Keys
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Kelola API Key Gemini untuk auto-generate prompt. Sistem akan merotasi key & model otomatis untuk menghindari rate limit.
            </p>
          </div>
          <Button size="sm" onClick={openCreate} className="shrink-0">
            <Plus className="w-4 h-4 mr-1" /> Tambah
          </Button>
        </div>

        <a
          href="https://aistudio.google.com/apikey"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-xs text-primary hover:underline"
        >
          <ExtIcon className="w-3 h-3" /> Dapatkan Gemini API Key gratis di Google AI Studio
        </a>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Memuat...</p>
        ) : !keys || keys.length === 0 ? (
          <div className="border border-dashed rounded-md p-6 text-center text-sm text-muted-foreground">
            Belum ada API Key. Tambahkan minimal 1 untuk mulai auto-generate prompt.
          </div>
        ) : (
          <div className="space-y-3">
            {keys.map((k) => (
              <div key={k.id} className="border rounded-md p-3 bg-card space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-sm break-all">{k.label}</h3>
                      {k.is_active ? (
                        <Badge variant="default" className="text-[10px] bg-emerald-600 hover:bg-emerald-600">Aktif</Badge>
                      ) : (
                        <Badge variant="secondary" className="text-[10px]">Nonaktif</Badge>
                      )}
                      {k.last_error ? (
                        <Badge variant="destructive" className="text-[10px] gap-1">
                          <AlertCircle className="w-3 h-3" /> Error
                        </Badge>
                      ) : k.last_used_at ? (
                        <Badge variant="outline" className="text-[10px] gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-500" /> OK
                        </Badge>
                      ) : null}
                    </div>
                    <p className="text-[11px] text-muted-foreground font-mono mt-1 break-all">
                      {maskKey(k.api_key)}
                    </p>
                    {k.last_used_at && (
                      <p className="text-[10px] text-muted-foreground mt-1">
                        Terakhir dipakai: {new Date(k.last_used_at).toLocaleString('id-ID')}
                        {k.last_used_model ? ` • ${k.last_used_model}` : ''}
                      </p>
                    )}
                    {k.last_error && (
                      <p className="text-[10px] text-destructive mt-1 break-words">{k.last_error}</p>
                    )}
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={() => handleTest(k)} disabled={testingId === k.id}>
                      {testingId === k.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={() => openEdit(k)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0 text-destructive" onClick={() => setDeleteId(k.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editing ? 'Edit API Key' : 'Tambah API Key'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label className="text-xs">Label</Label>
                <Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Mis. Key Utama" />
              </div>
              <div>
                <Label className="text-xs">API Key</Label>
                <Input
                  type="password"
                  value={form.api_key}
                  onChange={(e) => setForm({ ...form, api_key: e.target.value })}
                  placeholder="AIza..."
                  autoComplete="off"
                />
              </div>
              <div>
                <Label className="text-xs">Urutan</Label>
                <Input
                  type="number"
                  value={form.order_index}
                  onChange={(e) => setForm({ ...form, order_index: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-xs">Aktif</Label>
                <Switch checked={form.is_active} onCheckedChange={(v) => setForm({ ...form, is_active: v })} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
              <Button onClick={handleSubmit} disabled={createMut.isPending || updateMut.isPending}>
                Simpan
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus API Key?</AlertDialogTitle>
              <AlertDialogDescription>Tindakan ini tidak dapat dibatalkan.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete}>Hapus</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AdminLayout>
  );
};

export default AdminGeminiApiKeys;
