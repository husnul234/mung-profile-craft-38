import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Loader2, Upload } from 'lucide-react';
import { uploadMaterialFile, type MaterialType } from '@/hooks/usePrivateClassMaterials';
import { toast } from 'sonner';

export type MaterialFormValue = {
  id?: string;
  title: string;
  description?: string | null;
  material_type: MaterialType;
  file_url?: string | null;
  external_url?: string | null;
  content?: string | null;
  order_index?: number;
  is_active?: boolean;
};

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  initial?: Partial<MaterialFormValue>;
  onSave: (v: MaterialFormValue) => void;
  uploadFolder: string; // e.g. `programs/{id}` or `slots/{id}`
  showActiveSwitch?: boolean;
};

const empty: MaterialFormValue = { title: '', description: '', material_type: 'file', is_active: true, order_index: 0 };

export const MaterialFormDialog = ({ open, onOpenChange, initial, onSave, uploadFolder, showActiveSwitch = true }: Props) => {
  const [data, setData] = useState<MaterialFormValue>(empty);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (open) setData({ ...empty, ...initial } as MaterialFormValue);
  }, [open, initial]);

  const handleUpload = async (file: File) => {
    try {
      setUploading(true);
      const url = await uploadMaterialFile(file, uploadFolder);
      setData(d => ({ ...d, file_url: url }));
      toast.success('File berhasil diupload');
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{data.id ? 'Edit' : 'Tambah'} Materi</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Judul</Label><Input value={data.title} onChange={e => setData(d => ({ ...d, title: e.target.value }))} /></div>
          <div>
            <Label>Tipe</Label>
            <Select value={data.material_type} onValueChange={(v: MaterialType) => setData(d => ({ ...d, material_type: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="file">File (Upload)</SelectItem>
                <SelectItem value="link">Link Eksternal</SelectItem>
                <SelectItem value="text">Teks/Catatan</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {data.material_type === 'file' && (
            <div>
              <Label>File</Label>
              <div className="flex gap-2 items-center">
                <Input type="file" onChange={e => e.target.files?.[0] && handleUpload(e.target.files[0])} disabled={uploading} />
                {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
              </div>
              {data.file_url && <a href={data.file_url} target="_blank" rel="noreferrer" className="text-xs text-primary underline mt-1 inline-block break-all">{data.file_url}</a>}
            </div>
          )}

          {data.material_type === 'link' && (
            <div><Label>URL</Label><Input value={data.external_url || ''} onChange={e => setData(d => ({ ...d, external_url: e.target.value }))} placeholder="https://..." /></div>
          )}

          {data.material_type === 'text' && (
            <div><Label>Isi Catatan</Label><Textarea rows={6} value={data.content || ''} onChange={e => setData(d => ({ ...d, content: e.target.value }))} /></div>
          )}

          <div><Label>Deskripsi (opsional)</Label><Textarea rows={2} value={data.description || ''} onChange={e => setData(d => ({ ...d, description: e.target.value }))} /></div>
          <div><Label>Urutan</Label><Input type="number" value={data.order_index ?? 0} onChange={e => setData(d => ({ ...d, order_index: parseInt(e.target.value) || 0 }))} /></div>

          {showActiveSwitch && (
            <div className="flex items-center gap-2">
              <Switch checked={data.is_active !== false} onCheckedChange={v => setData(d => ({ ...d, is_active: v }))} />
              <Label>Aktif</Label>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button onClick={() => { if (!data.title) return toast.error('Judul wajib diisi'); onSave(data); }}>Simpan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
