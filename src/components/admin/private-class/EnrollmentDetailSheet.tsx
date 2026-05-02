import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, ClipboardCheck, BarChart3 } from 'lucide-react';
import { useEnrollmentAssignments, useEnrollmentProgress, type Assignment } from '@/hooks/usePrivateClassAssignments';
import type { EnrollmentRow } from '@/hooks/usePrivateClassEnrollments';
import { AssignmentFormDialog } from './AssignmentFormDialog';
import { AssignmentReviewDialog } from './AssignmentReviewDialog';

const statusVariant = (s: Assignment['status']): any => {
  if (s === 'accepted') return 'default';
  if (s === 'rejected') return 'destructive';
  if (s === 'submitted') return 'secondary';
  return 'outline';
};

const statusLabel: Record<Assignment['status'], string> = {
  assigned: 'Belum Dikerjakan',
  submitted: 'Menunggu Review',
  accepted: 'Diterima',
  rejected: 'Ditolak',
  revision_requested: 'Perlu Revisi',
};

type Props = { open: boolean; onOpenChange: (o: boolean) => void; enrollment?: EnrollmentRow | null };

export const EnrollmentDetailSheet = ({ open, onOpenChange, enrollment }: Props) => {
  const enrollmentId = enrollment?.id;
  const { data: assignments = [], isLoading, upsert, remove } = useEnrollmentAssignments(enrollmentId);
  const { data: progress } = useEnrollmentProgress(enrollmentId);
  const [formDialog, setFormDialog] = useState<{ open: boolean; data?: Partial<Assignment> }>({ open: false });
  const [reviewDialog, setReviewDialog] = useState<{ open: boolean; id?: string }>({ open: false });

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{enrollment?.member?.full_name || 'Detail Siswa'}</SheetTitle>
            <p className="text-xs text-muted-foreground">{enrollment?.program?.title}</p>
          </SheetHeader>

          <Tabs defaultValue="tugas" className="mt-4">
            <TabsList className="grid grid-cols-2 w-full">
              <TabsTrigger value="tugas"><ClipboardCheck className="w-4 h-4 mr-1.5" />Tugas</TabsTrigger>
              <TabsTrigger value="progress"><BarChart3 className="w-4 h-4 mr-1.5" />Progress</TabsTrigger>
            </TabsList>

            <TabsContent value="tugas" className="mt-4 space-y-3">
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted-foreground">{assignments.length} tugas</p>
                <Button size="sm" onClick={() => setFormDialog({ open: true })}><Plus className="w-4 h-4 mr-1" /> Buat Tugas</Button>
              </div>

              {isLoading ? (
                <Skeleton className="h-20 w-full" />
              ) : assignments.length === 0 ? (
                <p className="text-center py-8 text-sm text-muted-foreground border border-dashed rounded-lg">Belum ada tugas. Klik "Buat Tugas".</p>
              ) : (
                <div className="space-y-2">
                  {assignments.map(a => (
                    <div key={a.id} className="border rounded-lg p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-sm">{a.title}</p>
                          {a.deadline && <p className="text-xs text-muted-foreground mt-0.5">Deadline: {new Date(a.deadline).toLocaleString('id-ID')}</p>}
                          <Badge variant={statusVariant(a.status)} className="text-xs mt-1.5">{statusLabel[a.status]}</Badge>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button size="sm" variant="outline" onClick={() => setReviewDialog({ open: true, id: a.id })}>Review</Button>
                          <Button size="icon" variant="ghost" onClick={() => setFormDialog({ open: true, data: a })}><Pencil className="w-4 h-4" /></Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild><Button size="icon" variant="ghost" className="text-destructive"><Trash2 className="w-4 h-4" /></Button></AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader><AlertDialogTitle>Hapus tugas?</AlertDialogTitle><AlertDialogDescription>"{a.title}" beserta semua submission akan dihapus.</AlertDialogDescription></AlertDialogHeader>
                              <AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction onClick={() => remove.mutate(a.id)}>Hapus</AlertDialogAction></AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="progress" className="mt-4 space-y-3">
              <div className="border rounded-lg p-4">
                <p className="text-sm text-muted-foreground">Penyelesaian Tugas</p>
                <p className="text-3xl font-bold mt-1">{progress?.percent ?? 0}%</p>
                <Progress value={progress?.percent ?? 0} className="mt-3" />
                <div className="grid grid-cols-3 gap-2 mt-4 text-center text-xs">
                  <div><p className="text-2xl font-bold">{progress?.total ?? 0}</p><p className="text-muted-foreground">Total</p></div>
                  <div><p className="text-2xl font-bold text-emerald-500">{progress?.accepted ?? 0}</p><p className="text-muted-foreground">Diterima</p></div>
                  <div><p className="text-2xl font-bold text-amber-500">{(progress?.total ?? 0) - (progress?.accepted ?? 0)}</p><p className="text-muted-foreground">Pending</p></div>
                </div>
              </div>
              <div className="border rounded-lg p-4 text-sm">
                <p className="text-muted-foreground">Sisa Sesi</p>
                <p className="text-xl font-bold">{enrollment?.sessions_remaining ?? 0} sesi</p>
              </div>
            </TabsContent>
          </Tabs>
        </SheetContent>
      </Sheet>

      {enrollmentId && (
        <AssignmentFormDialog
          open={formDialog.open}
          onOpenChange={o => setFormDialog({ open: o, data: o ? formDialog.data : undefined })}
          enrollmentId={enrollmentId}
          initial={formDialog.data}
          onSave={v => upsert.mutate(v as any, { onSuccess: () => setFormDialog({ open: false }) })}
        />
      )}
      <AssignmentReviewDialog
        open={reviewDialog.open}
        onOpenChange={o => setReviewDialog({ open: o, id: o ? reviewDialog.id : undefined })}
        assignmentId={reviewDialog.id}
      />
    </>
  );
};
