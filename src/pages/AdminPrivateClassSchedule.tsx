import { useState, useMemo } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { usePrivateClassSlots, type SlotRow } from '@/hooks/usePrivateClassSlots';
import { usePrivateClassPrograms } from '@/hooks/usePrivateClassPrograms';
import { usePrivateClassEnrollments } from '@/hooks/usePrivateClassEnrollments';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, CalendarDays, Video, FileText, User } from 'lucide-react';

const STATUS_VARIANT: Record<string, 'default' | 'secondary' | 'outline' | 'destructive'> = {
  available: 'outline', booked: 'default', completed: 'secondary', cancelled: 'destructive',
};

const formatDateLabel = (iso: string) => new Date(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const formatTime = (iso: string) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
};

const AdminPrivateClassSchedule = () => {
  const { slots, isLoading, upsert, remove } = usePrivateClassSlots();
  const { programs } = usePrivateClassPrograms();
  const { enrollments } = usePrivateClassEnrollments();

  const [dialog, setDialog] = useState<{ open: boolean; data: Partial<SlotRow> }>({ open: false, data: {} });

  const openNew = () => {
    const now = new Date();
    now.setMinutes(0, 0, 0); now.setHours(now.getHours() + 1);
    const end = new Date(now.getTime() + 60 * 60000);
    setDialog({ open: true, data: { start_time: now.toISOString(), end_time: end.toISOString(), status: 'available' } });
  };
  const openEdit = (s: SlotRow) => setDialog({ open: true, data: { ...s } });

  const save = () => {
    if (!dialog.data.start_time || !dialog.data.end_time) return;
    const payload: any = { ...dialog.data };
    // empty strings → null
    ['program_id','enrollment_id','student_id','meet_link','materials_url','notes'].forEach(k => {
      if (payload[k] === '') payload[k] = null;
    });
    upsert.mutate(payload, { onSuccess: () => setDialog({ open: false, data: {} }) });
  };

  const grouped = useMemo(() => {
    const map = new Map<string, SlotRow[]>();
    slots.forEach(s => {
      const key = new Date(s.start_time).toISOString().slice(0, 10);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(s);
    });
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [slots]);

  const enrollmentsForProgram = (programId?: string | null) => {
    if (!programId) return enrollments;
    return enrollments.filter(e => e.program_id === programId);
  };

  return (
    <AdminLayout title="Sesi Privat - Jadwal">
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <CalendarDays className="w-6 h-6" />
            <h1 className="text-2xl font-bold">Jadwal Sesi</h1>
            {slots && <Badge variant="secondary">{slots.length} slot</Badge>}
          </div>
          <Button onClick={openNew}><Plus className="w-4 h-4 mr-1" /> Tambah Slot</Button>
        </div>

        {isLoading ? (
          <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full" />)}</div>
        ) : grouped.length === 0 ? (
          <p className="text-center py-12 text-muted-foreground">Belum ada slot. Tambah slot kosong agar siswa bisa booking.</p>
        ) : (
          <div className="space-y-5">
            {grouped.map(([date, items]) => (
              <div key={date}>
                <h3 className="font-semibold text-sm mb-2 text-muted-foreground">{formatDateLabel(date + 'T00:00')}</h3>
                <div className="space-y-2">
                  {items.map(s => (
                    <div key={s.id} className="border rounded-lg p-3 flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium">{formatTime(s.start_time)} – {formatTime(s.end_time)}</span>
                          <Badge variant={STATUS_VARIANT[s.status]} className="text-xs">{s.status}</Badge>
                          {s.program?.title && <Badge variant="outline" className="text-xs">{s.program.title}</Badge>}
                        </div>
                        {s.student?.full_name && (
                          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1"><User className="w-3 h-3" />{s.student.full_name}</p>
                        )}
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground flex-wrap">
                          {s.meet_link && <a href={s.meet_link} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-primary hover:underline"><Video className="w-3 h-3" />Meet</a>}
                          {s.materials_url && <a href={s.materials_url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-primary hover:underline"><FileText className="w-3 h-3" />Materi</a>}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(s)}><Pencil className="w-4 h-4" /></Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="w-4 h-4" /></Button></AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader><AlertDialogTitle>Hapus slot?</AlertDialogTitle><AlertDialogDescription>Slot ini akan dihapus permanen.</AlertDialogDescription></AlertDialogHeader>
                            <AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction onClick={() => remove.mutate(s.id)}>Hapus</AlertDialogAction></AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={dialog.open} onOpenChange={o => { if (!o) setDialog({ open: false, data: {} }); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{dialog.data.id ? 'Edit' : 'Tambah'} Slot</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Mulai</Label><Input type="datetime-local" value={dialog.data.start_time ? toLocalInput(dialog.data.start_time) : ''} onChange={e => setDialog(p => ({ ...p, data: { ...p.data, start_time: new Date(e.target.value).toISOString() } }))} /></div>
              <div><Label>Selesai</Label><Input type="datetime-local" value={dialog.data.end_time ? toLocalInput(dialog.data.end_time) : ''} onChange={e => setDialog(p => ({ ...p, data: { ...p.data, end_time: new Date(e.target.value).toISOString() } }))} /></div>
            </div>
            <div>
              <Label>Program (opsional)</Label>
              <Select value={dialog.data.program_id || 'none'} onValueChange={v => setDialog(p => ({ ...p, data: { ...p.data, program_id: v === 'none' ? null : v, enrollment_id: null } }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">— Tidak ada —</SelectItem>
                  {programs.map(p => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={dialog.data.status || 'available'} onValueChange={v => setDialog(p => ({ ...p, data: { ...p.data, status: v as any } }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">Available (kosong)</SelectItem>
                  <SelectItem value="booked">Booked</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Assign Siswa (opsional)</Label>
              <Select value={dialog.data.enrollment_id || 'none'} onValueChange={v => {
                if (v === 'none') {
                  setDialog(p => ({ ...p, data: { ...p.data, enrollment_id: null, student_id: null, status: 'available' } }));
                } else {
                  const en = enrollments.find(e => e.id === v);
                  setDialog(p => ({
                    ...p,
                    data: {
                      ...p.data,
                      enrollment_id: v,
                      student_id: en?.member_id ?? null,
                      // auto isi program dari enrollment & set status booked
                      program_id: p.data.program_id ?? en?.program_id ?? null,
                      status: p.data.status === 'available' || !p.data.status ? 'booked' : p.data.status,
                    },
                  }));
                }
              }}>
                <SelectTrigger><SelectValue placeholder="— Belum assign (slot kosong) —" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">— Belum assign (slot kosong) —</SelectItem>
                  {enrollmentsForProgram(dialog.data.program_id).map(e => (
                    <SelectItem key={e.id} value={e.id}>{e.member?.full_name} — {e.program?.title} (sisa {e.sessions_remaining})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">Pilih siswa untuk langsung jadwalkan sesi. Status otomatis "booked".</p>
            </div>
            <div><Label>Nomor Sesi (opsional)</Label><Input type="number" value={dialog.data.session_number ?? ''} onChange={e => setDialog(p => ({ ...p, data: { ...p.data, session_number: e.target.value ? parseInt(e.target.value) : null } }))} /></div>
            <div><Label>Link Google Meet</Label><Input value={dialog.data.meet_link || ''} onChange={e => setDialog(p => ({ ...p, data: { ...p.data, meet_link: e.target.value } }))} placeholder="https://meet.google.com/..." /></div>
            <div><Label>Link Materi</Label><Input value={dialog.data.materials_url || ''} onChange={e => setDialog(p => ({ ...p, data: { ...p.data, materials_url: e.target.value } }))} placeholder="https://..." /></div>
            <div><Label>Catatan</Label><Textarea value={dialog.data.notes || ''} onChange={e => setDialog(p => ({ ...p, data: { ...p.data, notes: e.target.value } }))} /></div>
          </div>
          <DialogFooter><Button onClick={save}>Simpan</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminPrivateClassSchedule;
