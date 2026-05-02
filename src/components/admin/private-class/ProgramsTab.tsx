import { useState } from 'react';
import { usePrivateClassPrograms, type PrivateClassProgram } from '@/hooks/usePrivateClassPrograms';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, Clock, ChevronDown } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ProgramMaterialsList } from './ProgramMaterialsList';
import { cn } from '@/lib/utils';

const empty: Partial<PrivateClassProgram> = {
  title: '', description: '', image_url: '', duration_minutes: 60, total_sessions: 1, price: null, is_active: true, order_index: 0,
};

export const ProgramsTab = () => {
  const { programs, isLoading, upsert, remove } = usePrivateClassPrograms();
  const [dialog, setDialog] = useState<{ open: boolean; data: Partial<PrivateClassProgram> }>({ open: false, data: empty });

  const openNew = () => setDialog({ open: true, data: { ...empty, order_index: programs.length } });
  const openEdit = (p: PrivateClassProgram) => setDialog({ open: true, data: { ...p } });
  const save = () => {
    if (!dialog.data.title) return;
    upsert.mutate(dialog.data as any, { onSuccess: () => setDialog({ open: false, data: empty }) });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <p className="text-sm text-muted-foreground">{programs.length} program tersedia</p>
        <Button onClick={openNew} size="sm"><Plus className="w-4 h-4 mr-1" /> Tambah Program</Button>
      </div>

      {isLoading ? (
        <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : programs.length === 0 ? (
        <p className="text-center py-12 text-muted-foreground">Belum ada program. Klik "Tambah" untuk mulai.</p>
      ) : (
        <div className="space-y-3">
          {programs.map(p => (
            <Collapsible key={p.id} className="border rounded-lg">
              <div className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold">{p.title}</p>
                    {!p.is_active && <Badge variant="secondary">Nonaktif</Badge>}
                  </div>
                  {p.description && <p className="text-xs text-muted-foreground line-clamp-2">{p.description}</p>}
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{p.duration_minutes} menit</span>
                    <span>{p.total_sessions} sesi</span>
                    {p.price && <span>Rp{p.price.toLocaleString('id-ID')}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="icon" className="group/trigger">
                      <ChevronDown className="w-4 h-4 transition-transform group-data-[state=open]/trigger:rotate-180" />
                    </Button>
                  </CollapsibleTrigger>
                  <Button variant="ghost" size="icon" onClick={() => openEdit(p)}><Pencil className="w-4 h-4" /></Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="w-4 h-4" /></Button></AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader><AlertDialogTitle>Hapus program?</AlertDialogTitle><AlertDialogDescription>"{p.title}" akan dihapus permanen.</AlertDialogDescription></AlertDialogHeader>
                      <AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction onClick={() => remove.mutate(p.id)}>Hapus</AlertDialogAction></AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
              <CollapsibleContent className="px-4 pb-4">
                <ProgramMaterialsList programId={p.id} />
              </CollapsibleContent>
            </Collapsible>
          ))}
        </div>
      )}

      <Dialog open={dialog.open} onOpenChange={o => { if (!o) setDialog({ open: false, data: empty }); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{dialog.data.id ? 'Edit' : 'Tambah'} Program</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Judul</Label><Input value={dialog.data.title || ''} onChange={e => setDialog(p => ({ ...p, data: { ...p.data, title: e.target.value } }))} /></div>
            <div><Label>Deskripsi</Label><Textarea value={dialog.data.description || ''} onChange={e => setDialog(p => ({ ...p, data: { ...p.data, description: e.target.value } }))} /></div>
            <div><Label>URL Gambar (opsional)</Label><Input value={dialog.data.image_url || ''} onChange={e => setDialog(p => ({ ...p, data: { ...p.data, image_url: e.target.value } }))} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Durasi (menit)</Label><Input type="number" value={dialog.data.duration_minutes ?? 60} onChange={e => setDialog(p => ({ ...p, data: { ...p.data, duration_minutes: parseInt(e.target.value) || 60 } }))} /></div>
              <div><Label>Total Sesi</Label><Input type="number" value={dialog.data.total_sessions ?? 1} onChange={e => setDialog(p => ({ ...p, data: { ...p.data, total_sessions: parseInt(e.target.value) || 1 } }))} /></div>
            </div>
            <div><Label>Harga (opsional)</Label><Input type="number" value={dialog.data.price ?? ''} onChange={e => setDialog(p => ({ ...p, data: { ...p.data, price: e.target.value ? parseFloat(e.target.value) : null } }))} /></div>
            <div><Label>Urutan</Label><Input type="number" value={dialog.data.order_index ?? 0} onChange={e => setDialog(p => ({ ...p, data: { ...p.data, order_index: parseInt(e.target.value) || 0 } }))} /></div>
            <div className="flex items-center gap-2"><Switch checked={dialog.data.is_active !== false} onCheckedChange={v => setDialog(p => ({ ...p, data: { ...p.data, is_active: v } }))} /><Label>Aktif</Label></div>
          </div>
          <DialogFooter><Button onClick={save}>Simpan</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
