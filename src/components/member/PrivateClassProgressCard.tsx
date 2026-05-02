import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ClipboardCheck, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMyAssignments } from '@/hooks/usePrivateClassAssignments';
import { useMemo } from 'react';

export const PrivateClassProgressCard = ({ memberId }: { memberId?: string }) => {
  const { data: assignments = [], isLoading } = useMyAssignments(memberId);

  const stats = useMemo(() => {
    const total = assignments.length;
    const accepted = assignments.filter(a => a.status === 'accepted').length;
    const pending = assignments.filter(a => a.status !== 'accepted').length;
    const percent = total > 0 ? Math.round((accepted / total) * 100) : 0;

    // Group per program
    const byProgram = new Map<string, { title: string; total: number; accepted: number }>();
    assignments.forEach(a => {
      const id = a.enrollment?.program?.id;
      const title = a.enrollment?.program?.title || 'Program';
      if (!id) return;
      if (!byProgram.has(id)) byProgram.set(id, { title, total: 0, accepted: 0 });
      const v = byProgram.get(id)!;
      v.total += 1;
      if (a.status === 'accepted') v.accepted += 1;
    });

    return { total, accepted, pending, percent, programs: Array.from(byProgram.values()) };
  }, [assignments]);

  return (
    <Card>
      <CardHeader>
        <CardDescription>Progress tugas sesi privat</CardDescription>
        <CardTitle className="flex items-center gap-2"><ClipboardCheck className="w-5 h-5" /> Tugas Saya</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-24 w-full" />
        ) : stats.total === 0 ? (
          <div className="text-sm text-muted-foreground space-y-3">
            <p>Belum ada tugas dari guru.</p>
            <Button asChild variant="outline" size="sm"><Link to="/member/private-class">Buka Sesi Privat <ArrowRight className="w-3 h-3 ml-1" /></Link></Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-end mb-1">
                <p className="text-3xl font-bold">{stats.percent}%</p>
                <p className="text-xs text-muted-foreground">{stats.accepted} dari {stats.total} selesai</p>
              </div>
              <Progress value={stats.percent} />
            </div>
            {stats.programs.length > 0 && (
              <div className="space-y-2">
                {stats.programs.map((p, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="truncate pr-2">{p.title}</span>
                      <span className="text-muted-foreground shrink-0">{p.accepted}/{p.total}</span>
                    </div>
                    <Progress value={p.total > 0 ? (p.accepted / p.total) * 100 : 0} className="h-1.5" />
                  </div>
                ))}
              </div>
            )}
            {stats.pending > 0 && (
              <Button asChild size="sm" className="w-full">
                <Link to="/member/private-class">Kerjakan {stats.pending} tugas pending <ArrowRight className="w-3 h-3 ml-1" /></Link>
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
