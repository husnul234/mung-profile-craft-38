import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, ClipboardCheck, BookOpen } from 'lucide-react';
import { useMyAssignments, type Assignment } from '@/hooks/usePrivateClassAssignments';
import { useMyProgramMaterials } from '@/hooks/usePrivateClassMaterials';
import { MaterialList } from './MaterialList';
import { AssignmentDetailDialog } from './AssignmentDetailDialog';
import { cn } from '@/lib/utils';

const statusBadge = (s: Assignment['status']) => {
  const map: Record<Assignment['status'], { label: string; cls: string }> = {
    assigned: { label: 'Belum Dikerjakan', cls: 'bg-blue-500/15 text-blue-500 border-blue-500/30' },
    submitted: { label: 'Menunggu Review', cls: 'bg-amber-500/15 text-amber-500 border-amber-500/30' },
    accepted: { label: 'Diterima', cls: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30' },
    rejected: { label: 'Ditolak', cls: 'bg-red-500/15 text-red-500 border-red-500/30' },
    revision_requested: { label: 'Perlu Revisi', cls: 'bg-orange-500/15 text-orange-500 border-orange-500/30' },
  };
  const v = map[s];
  return <Badge variant="outline" className={cn('text-xs', v.cls)}>{v.label}</Badge>;
};

type Props = { memberId?: string; programIds: string[] };

export const PrivateClassMaterialsAndTasks = ({ memberId, programIds }: Props) => {
  const { data: assignments = [], isLoading: loadingA } = useMyAssignments(memberId);
  const { data: materials = [], isLoading: loadingM } = useMyProgramMaterials(programIds);
  const [detail, setDetail] = useState<{ open: boolean; id?: string }>({ open: false });

  const materialsByProgram = useMemo(() => {
    const map = new Map<string, { title: string; items: typeof materials }>();
    materials.forEach(m => {
      const id = m.program?.id || m.program_id;
      const title = m.program?.title || 'Program';
      if (!map.has(id)) map.set(id, { title, items: [] });
      map.get(id)!.items.push(m);
    });
    return Array.from(map.entries());
  }, [materials]);

  const pendingCount = assignments.filter(a => a.status !== 'accepted').length;

  return (
    <>
      {/* Tugas Saya */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4 text-primary" /> Tugas Saya
          {pendingCount > 0 && <Badge variant="default" className="text-xs">{pendingCount} aktif</Badge>}
        </h2>
        {loadingA ? (
          <Skeleton className="h-20 w-full" />
        ) : assignments.length === 0 ? (
          <Card className="p-6 text-center border-dashed">
            <p className="text-sm text-muted-foreground">Belum ada tugas dari guru.</p>
          </Card>
        ) : (
          <div className="space-y-2">
            {assignments.map(a => (
              <Card key={a.id} className="p-3">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm">{a.title}</p>
                    {a.enrollment?.program?.title && <p className="text-xs text-muted-foreground">{a.enrollment.program.title}</p>}
                    <div className="flex gap-2 mt-1.5 flex-wrap">
                      {statusBadge(a.status)}
                      {a.deadline && <Badge variant="outline" className="text-xs">⏰ {new Date(a.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</Badge>}
                    </div>
                  </div>
                  <Button size="sm" onClick={() => setDetail({ open: true, id: a.id })}>
                    {a.status === 'assigned' ? 'Kerjakan' : 'Lihat'}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Materi Program */}
      {programIds.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-primary" /> Materi Program
          </h2>
          {loadingM ? (
            <Skeleton className="h-20 w-full" />
          ) : materialsByProgram.length === 0 ? (
            <Card className="p-6 text-center border-dashed">
              <p className="text-sm text-muted-foreground">Belum ada materi tersedia.</p>
            </Card>
          ) : (
            <div className="space-y-2">
              {materialsByProgram.map(([id, { title, items }]) => (
                <Collapsible key={id} className="border rounded-lg">
                  <CollapsibleTrigger className="w-full p-3 flex items-center justify-between gap-2 group/m">
                    <span className="text-sm font-medium truncate">{title}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">{items.length}</Badge>
                      <ChevronDown className="w-4 h-4 transition-transform group-data-[state=open]/m:rotate-180" />
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="px-3 pb-3">
                    <MaterialList items={items} />
                  </CollapsibleContent>
                </Collapsible>
              ))}
            </div>
          )}
        </section>
      )}

      <AssignmentDetailDialog
        open={detail.open}
        onOpenChange={o => setDetail({ open: o, id: o ? detail.id : undefined })}
        assignmentId={detail.id}
      />
    </>
  );
};
