import { useState, useMemo } from 'react';
import { usePrivateClassEnrollments, type EnrollmentRow } from '@/hooks/usePrivateClassEnrollments';
import { usePrivateClassPrograms } from '@/hooks/usePrivateClassPrograms';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, Search, ClipboardList } from 'lucide-react';
import { EnrollmentDetailSheet } from './EnrollmentDetailSheet';

export const StudentsTab = () => {
  const { enrollments, isLoading, upsert, remove } = usePrivateClassEnrollments();
  const { programs } = usePrivateClassPrograms();
  const { data: members = [] } = useQuery({
    queryKey: ['member_profiles_list'],
    queryFn: async () => {
      const { data, error } = await supabase.from('member_profiles').select('id, full_name, user_id').order('full_name');
      if (error) throw error;
      return data;
    },
  });

  const [dialog, setDialog] = useState<{ open: boolean; data: Partial<EnrollmentRow> }>({ open: false, data: {} });
  const [detailSheet, setDetailSheet] = useState<{ open: boolean; enrollment: EnrollmentRow | null }>({ open: false, enrollment: null });
  const [search, setSearch] = useState('');

  const openNew = () => setDialog({ open: true, data: { sessions_remaining: 1, status: 'active' } });
  const openEdit = (e: EnrollmentRow) => setDialog({ open: true, data: { ...e } });
  const save = () => {
    if (!dialog.data.member_id || !dialog.data.program_id) return;
    upsert.mutate(dialog.data as any, { onSuccess: () => setDialog({ open: false, data: {} }) });
  };

  const filtered = useMemo(() => {
    if (!search) return enrollments;
    const s = search.toLowerCase();
    return enrollments.filter(e => e.member?.full_name.toLowerCase().includes(s) || e.program?.title.toLowerCase().includes(s));
  }, [enrollments, search]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <p className="text-sm text-muted-foreground">{enrollments.length} pendaftaran</p>
        <Button onClick={openNew} size="sm"><Plus className="w-4 h-4 mr-1" /> Daftarkan Siswa</Button>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Cari siswa atau program..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
      </div>

      {isLoading ? (
        <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}</div>
      ) : filtered.length === 0 ? (
        <p className="text-center py-12 text-muted-foreground">Belum ada pendaftaran.</p>
      ) : (
        <div className="space-y-2">
          {filtered.map(e => (
            <div key={e.id} className="border rounded-lg p-3 flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium truncate">{e.member?.full_name || '-'}</p>
                <p className="text-xs text-muted-foreground truncate">{e.program?.title || '-'}</p>
                <div className="flex gap-2 mt-1">
                  <Badge variant="outline" className="text-xs">Sisa: {e.sessions_remaining}</Badge>
                  <Badge variant={e.status === 'active' ? 'default' : 'secondary'} className="text-xs">{e.status}</Badge>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Button variant="outline" size="sm" onClick={() => setDetailSheet({ open: true, enrollment: e })}>
                  <ClipboardList className="w-3.5 h-3.5 mr-1" /> Tugas
                </Button>
                <Button variant="ghost" size="icon" onClick={() => openEdit(e)}><Pencil className="w-4 h-4" /></Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="w-4 h-4" /></Button></AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader><AlertDialogTitle>Hapus pendaftaran?</AlertDialogTitle><AlertDialogDescription>Pendaftaran ini akan dihapus permanen.</AlertDialogDescription></AlertDialogHeader>
                    <AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction onClick={() => remove.mutate(e.id)}>Hapus</AlertDialogAction></AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialog.open} onOpenChange={o => { if (!o) setDialog({ open: false, data: {} }); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>{dialog.data.id ? 'Edit' : 'Daftarkan'} Siswa</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Member</Label>
              <Select value={dialog.data.member_id || ''} onValueChange={v => setDialog(p => ({ ...p, data: { ...p.data, member_id: v } }))}>
                <SelectTrigger><SelectValue placeholder="Pilih member..." /></SelectTrigger>
                <SelectContent>{members.map((m: any) => <SelectItem key={m.id} value={m.id}>{m.full_name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Program</Label>
              <Select value={dialog.data.program_id || ''} onValueChange={v => {
                const prog = programs.find(p => p.id === v);
                setDialog(p => ({ ...p, data: { ...p.data, program_id: v, sessions_remaining: p.data.id ? p.data.sessions_remaining : (prog?.total_sessions ?? 1) } }));
              }}>
                <SelectTrigger><SelectValue placeholder="Pilih program..." /></SelectTrigger>
                <SelectContent>{programs.map(p => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Sisa Sesi</Label><Input type="number" value={dialog.data.sessions_remaining ?? 1} onChange={e => setDialog(p => ({ ...p, data: { ...p.data, sessions_remaining: parseInt(e.target.value) || 0 } }))} /></div>
            <div>
              <Label>Status</Label>
              <Select value={dialog.data.status || 'active'} onValueChange={v => setDialog(p => ({ ...p, data: { ...p.data, status: v } }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Aktif</SelectItem>
                  <SelectItem value="completed">Selesai</SelectItem>
                  <SelectItem value="cancelled">Dibatalkan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Catatan</Label><Textarea value={dialog.data.notes || ''} onChange={e => setDialog(p => ({ ...p, data: { ...p.data, notes: e.target.value } }))} /></div>
          </div>
          <DialogFooter><Button onClick={save}>Simpan</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <EnrollmentDetailSheet
        open={detailSheet.open}
        onOpenChange={o => setDetailSheet({ open: o, enrollment: o ? detailSheet.enrollment : null })}
        enrollment={detailSheet.enrollment}
      />
    </div>
  );
};
