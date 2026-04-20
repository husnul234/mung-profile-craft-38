import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import type { SlotRow } from '@/hooks/usePrivateClassSlots';
import type { EnrollmentRow } from '@/hooks/usePrivateClassEnrollments';
import type { PrivateClassProgram } from '@/hooks/usePrivateClassPrograms';

const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
};

interface Props {
  open: boolean;
  data: Partial<SlotRow>;
  onChange: (updater: (d: Partial<SlotRow>) => Partial<SlotRow>) => void;
  onClose: () => void;
  onSave: () => void;
  programs: PrivateClassProgram[];
  enrollments: EnrollmentRow[];
}

export const SlotFormDialog = ({ open, data, onChange, onClose, onSave, programs, enrollments }: Props) => {
  const enrollmentsForProgram = data.program_id
    ? enrollments.filter(e => e.program_id === data.program_id)
    : enrollments;

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) onClose(); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{data.id ? 'Edit' : 'Tambah'} Slot</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Mulai</Label><Input type="datetime-local" value={data.start_time ? toLocalInput(data.start_time) : ''} onChange={e => onChange(d => ({ ...d, start_time: new Date(e.target.value).toISOString() }))} /></div>
            <div><Label>Selesai</Label><Input type="datetime-local" value={data.end_time ? toLocalInput(data.end_time) : ''} onChange={e => onChange(d => ({ ...d, end_time: new Date(e.target.value).toISOString() }))} /></div>
          </div>
          <div>
            <Label>Program (opsional)</Label>
            <Select value={data.program_id || 'none'} onValueChange={v => onChange(d => ({ ...d, program_id: v === 'none' ? null : v, enrollment_id: null }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">— Tidak ada —</SelectItem>
                {programs.map(p => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Status</Label>
            <Select value={data.status || 'available'} onValueChange={v => onChange(d => ({ ...d, status: v as any }))}>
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
            <Select value={data.enrollment_id || 'none'} onValueChange={v => {
              if (v === 'none') {
                onChange(d => ({ ...d, enrollment_id: null, student_id: null, status: 'available' }));
              } else {
                const en = enrollments.find(e => e.id === v);
                onChange(d => ({
                  ...d,
                  enrollment_id: v,
                  student_id: en?.member_id ?? null,
                  program_id: d.program_id ?? en?.program_id ?? null,
                  status: d.status === 'available' || !d.status ? 'booked' : d.status,
                }));
              }
            }}>
              <SelectTrigger><SelectValue placeholder="— Belum assign —" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">— Belum assign (slot kosong) —</SelectItem>
                {enrollmentsForProgram.map(e => (
                  <SelectItem key={e.id} value={e.id}>{e.member?.full_name} — {e.program?.title} (sisa {e.sessions_remaining})</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">Pilih siswa untuk langsung jadwalkan sesi. Status otomatis "booked".</p>
          </div>
          <div><Label>Nomor Sesi (opsional)</Label><Input type="number" value={data.session_number ?? ''} onChange={e => onChange(d => ({ ...d, session_number: e.target.value ? parseInt(e.target.value) : null }))} /></div>
          <div><Label>Link Google Meet</Label><Input value={data.meet_link || ''} onChange={e => onChange(d => ({ ...d, meet_link: e.target.value }))} placeholder="https://meet.google.com/..." /></div>
          <div><Label>Link Materi</Label><Input value={data.materials_url || ''} onChange={e => onChange(d => ({ ...d, materials_url: e.target.value }))} placeholder="https://..." /></div>
          <div><Label>Catatan</Label><Textarea value={data.notes || ''} onChange={e => onChange(d => ({ ...d, notes: e.target.value }))} /></div>
        </div>
        <DialogFooter><Button onClick={onSave}>Simpan</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
