import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { CheckCircle2, XCircle, RotateCw, FileText, Link2, MessageSquare } from 'lucide-react';
import { useAssignmentDetail, useReviewAssignment, type ReviewDecision } from '@/hooks/usePrivateClassAssignments';
import { toast } from 'sonner';

type Props = { open: boolean; onOpenChange: (o: boolean) => void; assignmentId?: string };

export const AssignmentReviewDialog = ({ open, onOpenChange, assignmentId }: Props) => {
  const { data, isLoading } = useAssignmentDetail(assignmentId);
  const review = useReviewAssignment();
  const [score, setScore] = useState<string>('');
  const [feedback, setFeedback] = useState<string>('');

  const latest = data?.submissions?.[0];

  const submitReview = (decision: ReviewDecision) => {
    if (!assignmentId) return;
    review.mutate({
      assignment_id: assignmentId,
      submission_id: latest?.id,
      decision,
      score: score ? parseInt(score) : null,
      feedback: feedback || undefined,
    }, {
      onSuccess: () => { setScore(''); setFeedback(''); onOpenChange(false); },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
        <DialogHeader><DialogTitle>Review Tugas</DialogTitle></DialogHeader>
        {isLoading ? <Skeleton className="h-40 w-full" /> : !data?.assignment ? (
          <p className="text-sm text-muted-foreground">Tugas tidak ditemukan.</p>
        ) : (
          <div className="space-y-4">
            <div className="border rounded-lg p-3">
              <p className="font-semibold">{data.assignment.title}</p>
              {data.assignment.description && <p className="text-sm text-muted-foreground mt-1 whitespace-pre-wrap">{data.assignment.description}</p>}
              <div className="flex gap-2 mt-2 flex-wrap">
                <Badge variant="outline" className="text-xs">Status: {data.assignment.status}</Badge>
                <Badge variant="outline" className="text-xs">Maks: {data.assignment.max_score}</Badge>
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold mb-2">Riwayat Pengumpulan ({data.submissions.length})</p>
              {data.submissions.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">Siswa belum mengumpulkan.</p>
              ) : (
                <div className="space-y-2">
                  {data.submissions.map(s => (
                    <div key={s.id} className="border rounded p-2 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="secondary" className="text-xs">v{s.version}</Badge>
                        <span className="text-xs text-muted-foreground">{new Date(s.submitted_at).toLocaleString('id-ID')}</span>
                      </div>
                      {s.file_url && <a href={s.file_url} target="_blank" rel="noreferrer" className="text-xs text-primary underline flex items-center gap-1 mt-1 break-all"><FileText className="w-3 h-3 shrink-0" />{s.file_url}</a>}
                      {s.external_url && <a href={s.external_url} target="_blank" rel="noreferrer" className="text-xs text-primary underline flex items-center gap-1 mt-1 break-all"><Link2 className="w-3 h-3 shrink-0" />{s.external_url}</a>}
                      {s.content && <p className="text-xs mt-1 whitespace-pre-wrap">{s.content}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {data.reviews.length > 0 && (
              <div>
                <p className="text-sm font-semibold mb-2">Riwayat Review</p>
                <div className="space-y-2">
                  {data.reviews.map(r => (
                    <div key={r.id} className="border rounded p-2 text-xs">
                      <div className="flex items-center justify-between">
                        <Badge variant={r.decision === 'accepted' ? 'default' : r.decision === 'rejected' ? 'destructive' : 'secondary'}>{r.decision}</Badge>
                        <span className="text-muted-foreground">{new Date(r.reviewed_at).toLocaleString('id-ID')}</span>
                      </div>
                      {r.score !== null && <p className="mt-1">Nilai: <strong>{r.score}</strong></p>}
                      {r.feedback && <p className="mt-1 flex items-start gap-1"><MessageSquare className="w-3 h-3 mt-0.5 shrink-0" />{r.feedback}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2 pt-2 border-t">
              <p className="text-sm font-semibold">Beri Review</p>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Nilai (0-{data.assignment.max_score})</Label><Input type="number" value={score} onChange={e => setScore(e.target.value)} /></div>
              </div>
              <div><Label>Feedback</Label><Textarea rows={3} value={feedback} onChange={e => setFeedback(e.target.value)} /></div>
            </div>
          </div>
        )}
        <DialogFooter className="gap-2 flex-wrap">
          <Button variant="outline" onClick={() => submitReview('revision_requested')} disabled={review.isPending}>
            <RotateCw className="w-4 h-4 mr-1" /> Minta Revisi
          </Button>
          <Button variant="destructive" onClick={() => submitReview('rejected')} disabled={review.isPending}>
            <XCircle className="w-4 h-4 mr-1" /> Tolak
          </Button>
          <Button onClick={() => submitReview('accepted')} disabled={review.isPending}>
            <CheckCircle2 className="w-4 h-4 mr-1" /> Terima
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
