import { useState, useMemo } from 'react';
import { usePrivateClassSlots, type SlotRow } from '@/hooks/usePrivateClassSlots';
import { usePrivateClassPrograms } from '@/hooks/usePrivateClassPrograms';
import { usePrivateClassEnrollments } from '@/hooks/usePrivateClassEnrollments';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar } from '@/components/ui/calendar';
import { Card } from '@/components/ui/card';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, Video, FileText, User, CalendarDays } from 'lucide-react';
import { SlotFormDialog } from './SlotFormDialog';
import { cn } from '@/lib/utils';

const formatTime = (iso: string) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const STATUS_LABEL: Record<string, string> = {
  available: 'Tersedia', booked: 'Terbooking', completed: 'Selesai', cancelled: 'Dibatalkan',
};

export const ScheduleCalendarTab = () => {
  const { slots, isLoading, upsert, remove } = usePrivateClassSlots();
  const { programs } = usePrivateClassPrograms();
  const { enrollments } = usePrivateClassEnrollments();
  const [selected, setSelected] = useState<Date>(new Date());
  const [dialog, setDialog] = useState<{ open: boolean; data: Partial<SlotRow> }>({ open: false, data: {} });

  // Modifier dates per status
  const modifiers = useMemo(() => {
    const avail: Date[] = []; const booked: Date[] = []; const completed: Date[] = []; const cancelled: Date[] = [];
    slots.forEach(s => {
      const d = new Date(s.start_time);
      if (s.status === 'available') avail.push(d);
      else if (s.status === 'booked') booked.push(d);
      else if (s.status === 'completed') completed.push(d);
      else if (s.status === 'cancelled') cancelled.push(d);
    });
    return { avail, booked, completed, cancelled };
  }, [slots]);

  const slotsOfDay = useMemo(
    () => slots.filter(s => sameDay(new Date(s.start_time), selected))
      .sort((a, b) => a.start_time.localeCompare(b.start_time)),
    [slots, selected]
  );

  const openNewAt = (date: Date) => {
    const start = new Date(date);
    start.setHours(19, 0, 0, 0);
    const end = new Date(start.getTime() + 60 * 60000);
    setDialog({ open: true, data: { start_time: start.toISOString(), end_time: end.toISOString(), status: 'available' } });
  };
  const openEdit = (s: SlotRow) => setDialog({ open: true, data: { ...s } });

  const save = () => {
    if (!dialog.data.start_time || !dialog.data.end_time) return;
    const payload: any = { ...dialog.data };
    ['program_id','enrollment_id','student_id','meet_link','materials_url','notes'].forEach(k => {
      if (payload[k] === '') payload[k] = null;
    });
    upsert.mutate(payload, { onSuccess: () => setDialog({ open: false, data: {} }) });
  };

  const statusColor: Record<string, string> = {
    available: 'bg-emerald-500',
    booked: 'bg-primary',
    completed: 'bg-muted-foreground',
    cancelled: 'bg-destructive',
  };

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="space-y-3">
          <div>
            <h3 className="font-semibold">Panduan isi jadwal guru</h3>
            <p className="text-sm text-muted-foreground">Gunakan alur ini supaya slot terlihat jelas untuk member dan mudah Anda kelola.</p>
          </div>
          <ol className="space-y-2 text-sm text-muted-foreground list-decimal pl-5">
            <li>Buat atau pilih program terlebih dulu, misalnya “Membuat Aplikasi tanpa Ngoding”.</li>
            <li>Klik tanggal di kalender, lalu pilih <span className="text-foreground font-medium">Tambah Slot</span>.</li>
            <li>Isi jam mulai dan selesai sesuai jadwal mengajar Anda.</li>
            <li>Biarkan status <span className="text-foreground font-medium">Available</span> jika slot masih kosong.</li>
            <li>Jika slot sudah untuk siswa tertentu, pilih siswa di kolom <span className="text-foreground font-medium">Assign Siswa</span> agar status menjadi booked.</li>
            <li>Tambahkan link Google Meet dan link materi jika sesi sudah siap.</li>
            <li>Contoh Pak Herman jam 20.00 WIB: pilih tanggal hari ini, isi 20.00–21.00, pilih program, assign Pak Herman, lalu simpan.</li>
          </ol>
        </div>
      </Card>

      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
          {Object.entries(STATUS_LABEL).map(([k, v]) => (
            <span key={k} className="flex items-center gap-1.5">
              <span className={cn('w-2 h-2 rounded-full', statusColor[k])} />{v}
            </span>
          ))}
        </div>
        <Button size="sm" onClick={() => openNewAt(selected)}><Plus className="w-4 h-4 mr-1" /> Tambah Slot</Button>
      </div>

      <div className="grid lg:grid-cols-[auto_1fr] gap-4">
        {/* Calendar */}
        <Card className="p-2 lg:p-3 w-fit mx-auto lg:mx-0">
          <Calendar
            mode="single"
            selected={selected}
            onSelect={d => d && setSelected(d)}
            modifiers={modifiers}
            modifiersClassNames={{
              avail: 'relative after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1.5 after:h-1.5 after:rounded-full after:bg-emerald-500',
              booked: 'relative after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1.5 after:h-1.5 after:rounded-full after:bg-primary',
              completed: 'relative after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1.5 after:h-1.5 after:rounded-full after:bg-muted-foreground',
              cancelled: 'relative after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1.5 after:h-1.5 after:rounded-full after:bg-destructive',
            }}
            className="pointer-events-auto"
          />
        </Card>

        {/* Day panel */}
        <div className="space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="font-semibold flex items-center gap-2">
              <CalendarDays className="w-4 h-4" />
              {selected.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              <Badge variant="secondary">{slotsOfDay.length}</Badge>
            </h3>
            <Button size="sm" variant="outline" onClick={() => openNewAt(selected)}>
              <Plus className="w-3 h-3 mr-1" />Slot di tanggal ini
            </Button>
          </div>

          {isLoading ? (
            <div className="space-y-2">{[1,2].map(i => <Skeleton key={i} className="h-16 w-full" />)}</div>
          ) : slotsOfDay.length === 0 ? (
            <p className="text-center text-muted-foreground py-12 text-sm border border-dashed rounded-lg">
              Tidak ada slot di tanggal ini.
            </p>
          ) : (
            <div className="space-y-2">
              {slotsOfDay.map(s => (
                <div key={s.id} className="border rounded-lg p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={cn('w-2 h-2 rounded-full shrink-0', statusColor[s.status])} />
                      <span className="font-medium">{formatTime(s.start_time)} – {formatTime(s.end_time)}</span>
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
          )}
        </div>
      </div>

      <SlotFormDialog
        open={dialog.open}
        data={dialog.data}
        onChange={updater => setDialog(p => ({ ...p, data: updater(p.data) }))}
        onClose={() => setDialog({ open: false, data: {} })}
        onSave={save}
        programs={programs}
        enrollments={enrollments}
      />
    </div>
  );
};
