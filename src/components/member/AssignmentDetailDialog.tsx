import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, FileText, Link2, MessageSquare, CheckCircle2 } from 'lucide-react';
import { useAssignmentDetail, useSubmitAssignment, type SubmissionType } from '@/hooks/usePrivateClassAssignments';
import { uploadMaterialFile } from '@/hooks/usePrivateClassMaterials';
import { toast } from 'sonner';

type Props = { open: boolean; onOpenChange: (o: boolean) => void; assignmentId?: string };

export const AssignmentDetailDialog = ({ open, onOpenChange, assignmentId }: Props) => {
  const { data, isLoading } = useAssignmentDetail(assignmentId);
  const submit = useSubmitAssignment();
  const [type, setType] = useState<SubmissionType>('file');
  const [fileUrl, setFileUrl] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [content, setContent] = useState('');
  const [uploading, setUploading] = useState(false);

  const a = data?.assignment;
  const isLocked = a?.status === 'accepted';

  const handleUpload = async (file: File) => {
    if (!assignmentId) return;
    try {
      setUploading(true);
      const url = await uploadMaterialFile(file, `submissions/${assignmentId}`);
      setFileUrl(url);
      toast.success('File terupload');
    } catch (e: any) { toast.error(e.message); } finally { setUploading(false); }
  };

  const handleSubmit = () => {
    if (!assignmentId) return;
    if (type === 'file' && !fileUrl) return toast.error('Upload file dulu');
    if (type === 'link' && !externalUrl) return toast.error('Isi URL');
    if (type === 'text' && !content) return toast.error('Isi jawaban');
    submit.mutate({
      assignment_id: assignmentId,
      submission_type: type,
      file_url: fileUrl || undefined,
      external_url: externalUrl || undefined,
      content: content || undefined,
    }, {
      onSuccess: () => { setFileUrl(''); setExternalUrl(''); setContent(''); },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
        <DialogHeader><DialogTitle>{a?.title || 'Tugas'}</DialogTitle></DialogHeader>
        {isLoading ? <Skeleton className="h-40 w-full" /> : !a ? (
          <p className="text-sm text-muted-foreground">Tugas tidak ditemukan.</p>
        ) : (
          <div className="space-y-4">
            <div className="border rounded-lg p-3">
              {a.description && <p className="text-sm whitespace-pre-wrap">{a.description}</p>}
              <div className="flex gap-2 mt-2 flex-wrap">
                <Badge variant="outline" className="text-xs">Status: {a.status}</Badge>
                {a.deadline && <Badge variant="outline" className="text-xs">Deadline: {new Date(a.deadline).toLocaleString('id-ID')}</Badge>}
              </div>
              {a.instructions_url && (
                <Button asChild size="sm" variant="outline" className="mt-2">
                  <a href={a.instructions_url} target="_blank" rel="noreferrer"><FileText className="w-3.5 h-3.5 mr-1" />Lihat Lampiran Soal</a>
                </Button>
              )}
            </div>

            {/* Reviews */}
            {data!.reviews.length > 0 && (
              <div>
                <p className="text-sm font-semibold mb-2">Feedback Guru</p>
                <div className="space-y-2">
                  {data!.reviews.map(r => (
                    <div key={r.id} className="border rounded p-2 text-sm">
                      <div className="flex items-center justify-between">
                        <Badge variant={r.decision === 'accepted' ? 'default' : r.decision === 'rejected' ? 'destructive' : 'secondary'}>{r.decision}</Badge>
                        <span className="text-xs text-muted-foreground">{new Date(r.reviewed_at).toLocaleString('id-ID')}</span>
                      </div>
                      {r.score !== null && <p className="mt-1 text-sm">Nilai: <strong>{r.score}/{a.max_score}</strong></p>}
                      {r.feedback && <p className="mt-1 text-xs flex items-start gap-1"><MessageSquare className="w-3 h-3 mt-0.5 shrink-0" />{r.feedback}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* My submissions */}
            {data!.submissions.length > 0 && (
              <div>
                <p className="text-sm font-semibold mb-2">Pengumpulan Saya ({data!.submissions.length})</p>
                <div className="space-y-1.5">
                  {data!.submissions.map(s => (
                    <div key={s.id} className="border rounded p-2 text-xs">
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary">v{s.version}</Badge>
                        <span className="text-muted-foreground">{new Date(s.submitted_at).toLocaleString('id-ID')}</span>
                      </div>
                      {s.file_url && <a href={s.file_url} target="_blank" rel="noreferrer" className="text-primary underline flex items-center gap-1 mt-1 break-all"><FileText className="w-3 h-3 shrink-0" />File</a>}
                      {s.external_url && <a href={s.external_url} target="_blank" rel="noreferrer" className="text-primary underline flex items-center gap-1 mt-1 break-all"><Link2 className="w-3 h-3 shrink-0" />{s.external_url}</a>}
                      {s.content && <p className="mt-1 whitespace-pre-wrap">{s.content}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Submit form */}
            {isLocked ? (
              <div className="border border-emerald-500/30 bg-emerald-500/10 rounded-lg p-3 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <p className="text-sm">Tugas sudah diterima. Tidak perlu submit lagi.</p>
              </div>
            ) : (
              <div className="space-y-3 pt-2 border-t">
                <p className="text-sm font-semibold">{data!.submissions.length > 0 ? 'Kumpulkan Revisi' : 'Kumpulkan Tugas'}</p>
                <div>
                  <Label>Tipe</Label>
                  <Select value={type} onValueChange={(v: SubmissionType) => setType(v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="file">Upload File</SelectItem>
                      <SelectItem value="link">Link Eksternal</SelectItem>
                      <SelectItem value="text">Teks/Jawaban</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {type === 'file' && (
                  <div>
                    <Label>File</Label>
                    <div className="flex gap-2 items-center">
                      <Input type="file" onChange={e => e.target.files?.[0] && handleUpload(e.target.files[0])} disabled={uploading} />
                      {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
                    </div>
                    {fileUrl && <p className="text-xs text-muted-foreground mt-1 break-all">✓ {fileUrl}</p>}
                  </div>
                )}
                {type === 'link' && (
                  <div><Label>URL</Label><Input value={externalUrl} onChange={e => setExternalUrl(e.target.value)} placeholder="https://..." /></div>
                )}
                {type === 'text' && (
                  <div><Label>Jawaban</Label><Textarea rows={5} value={content} onChange={e => setContent(e.target.value)} /></div>
                )}
              </div>
            )}
          </div>
        )}
        <DialogFooter>
          {!isLocked && a && <Button onClick={handleSubmit} disabled={submit.isPending}>Kumpulkan</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
