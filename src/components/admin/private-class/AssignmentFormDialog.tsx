import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { uploadMaterialFile } from '@/hooks/usePrivateClassMaterials';
import type { Assignment } from '@/hooks/usePrivateClassAssignments';
import { toast } from 'sonner';

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  enrollmentId: string;
  initial?: Partial<Assignment>;
  onSave: (v: Partial<Assignment> & { enrollment_id: string; title: string }) => void;
};

export const AssignmentFormDialog = ({ open, onOpenChange, enrollmentId, initial, onSave }: Props) => {
  const [data, setData] = useState<Partial<Assignment>>({});
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (open) setData({ max_score: 100, ...initial });
  }, [open, initial]);

  const handleUpload = async (file: File) => {
    try {
      setUploading(true);
      const url = await uploadMaterialFile(file, `assignments/${enrollmentId}`);
      setData(d => ({ ...d, instructions_url: url }));
      toast.success('Lampiran tersimpan');
    } catch (e: any) {
      toast.error(e.message);
    } finally { setUploading(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{data.id ? 'Edit' : 'Buat'} Tugas</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Judul Tugas</Label><Input value={data.title || ''} onChange={e => setData(d => ({ ...d, title: e.target.value }))} /></div>
          <div><Label>Deskripsi / Instruksi</Label><Textarea rows={5} value={data.description || ''} onChange={e => setData(d => ({ ...d, description: e.target.value }))} /></div>
          <div>
            <Label>Lampiran Soal (opsional)</Label>
            <div className="flex gap-2 items-center">
              <Input type="file" onChange={e => e.target.files?.[0] && handleUpload(e.target.files[0])} disabled={uploading} />
              {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
            </div>
            {data.instructions_url && <a href={data.instructions_url} target="_blank" rel="noreferrer" className="text-xs text-primary underline mt-1 inline-block break-all">{data.instructions_url}</a>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Deadline (opsional)</Label>
              <Input
                type="datetime-local"
                value={data.deadline ? new Date(data.deadline).toISOString().slice(0,16) : ''}
                onChange={e => setData(d => ({ ...d, deadline: e.target.value ? new Date(e.target.value).toISOString() : null }))}
              />
            </div>
            <div><Label>Skor Maks</Label><Input type="number" value={data.max_score ?? 100} onChange={e => setData(d => ({ ...d, max_score: parseInt(e.target.value) || 100 }))} /></div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={() => {
            if (!data.title) return toast.error('Judul wajib diisi');
            onSave({ ...data, enrollment_id: enrollmentId, title: data.title } as any);
          }}>Simpan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
