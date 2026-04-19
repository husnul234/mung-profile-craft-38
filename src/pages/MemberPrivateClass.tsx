import { useMemo, useState } from 'react';
import { MemberLayout } from '@/components/member/MemberLayout';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { useMyEnrollments } from '@/hooks/usePrivateClassEnrollments';
import { useMemberSlots } from '@/hooks/usePrivateClassSlots';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { Calendar, Clock, Video, FileText, GraduationCap } from 'lucide-react';

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const formatTime = (iso: string) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

const MemberPrivateClass = () => {
  const { profile } = useMemberAuth();
  const memberId = profile?.id;
  const { data: enrollments = [], isLoading: loadingEn } = useMyEnrollments(memberId);
  const { myUpcoming, available, book } = useMemberSlots(memberId);
  const [tab, setTab] = useState('jadwal');
  const [filterProgram, setFilterProgram] = useState<string | null>(null);

  const now = new Date();
  const upcoming = useMemo(() => (myUpcoming.data ?? []).filter(s => new Date(s.end_time) >= now && s.status !== 'cancelled'), [myUpcoming.data]);
  const history = useMemo(() => (myUpcoming.data ?? []).filter(s => new Date(s.end_time) < now || s.status === 'completed'), [myUpcoming.data]);

  const activeEnrollment = (programId?: string | null) =>
    enrollments.find((e: any) => e.program_id === programId && e.status === 'active' && e.sessions_remaining > 0);

  const filteredAvail = useMemo(() => {
    const list = available.data ?? [];
    if (!filterProgram) return list;
    return list.filter(s => s.program_id === filterProgram);
  }, [available.data, filterProgram]);

  return (
    <MemberLayout>
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <GraduationCap className="w-6 h-6 text-primary" />
          <h1 className="text-xl md:text-2xl font-bold">Sesi Privat 1-on-1</h1>
        </div>

        {/* Enrollment summary */}
        {loadingEn ? <Skeleton className="h-20 w-full" /> : enrollments.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {enrollments.map((e: any) => (
              <Card key={e.id} className="p-3">
                <p className="font-semibold text-sm">{e.program?.title}</p>
                <div className="flex items-center justify-between mt-1">
                  <Badge variant={e.status === 'active' ? 'default' : 'secondary'} className="text-xs">{e.status}</Badge>
                  <span className="text-xs text-muted-foreground">Sisa: {e.sessions_remaining}/{e.program?.total_sessions}</span>
                </div>
              </Card>
            ))}
          </div>
        )}

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid grid-cols-3 w-full">
            <TabsTrigger value="jadwal">Jadwal Saya</TabsTrigger>
            <TabsTrigger value="booking">Booking Slot</TabsTrigger>
            <TabsTrigger value="riwayat">Riwayat</TabsTrigger>
          </TabsList>

          <TabsContent value="jadwal" className="space-y-2">
            {myUpcoming.isLoading ? <Skeleton className="h-24 w-full" />
              : upcoming.length === 0 ? <p className="text-center text-muted-foreground py-8 text-sm">Belum ada sesi terjadwal.</p>
              : upcoming.map((s: any) => (
                <Card key={s.id} className="p-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm flex items-center gap-2"><Calendar className="w-4 h-4" />{formatDate(s.start_time)}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1"><Clock className="w-3 h-3" />{formatTime(s.start_time)} – {formatTime(s.end_time)}</p>
                      {s.program?.title && <Badge variant="outline" className="text-xs mt-1">{s.program.title}</Badge>}
                    </div>
                    <div className="flex gap-2">
                      {s.meet_link && <Button asChild size="sm" variant="default"><a href={s.meet_link} target="_blank" rel="noreferrer"><Video className="w-3 h-3 mr-1" />Meet</a></Button>}
                      {s.materials_url && <Button asChild size="sm" variant="outline"><a href={s.materials_url} target="_blank" rel="noreferrer"><FileText className="w-3 h-3 mr-1" />Materi</a></Button>}
                    </div>
                  </div>
                  {s.notes && <p className="text-xs text-muted-foreground mt-2">{s.notes}</p>}
                </Card>
              ))
            }
          </TabsContent>

          <TabsContent value="booking" className="space-y-3">
            {/* Filter */}
            <div className="flex gap-2 flex-wrap">
              <Button size="sm" variant={!filterProgram ? 'default' : 'outline'} onClick={() => setFilterProgram(null)}>Semua</Button>
              {enrollments.filter((e: any) => e.status === 'active').map((e: any) => (
                <Button key={e.id} size="sm" variant={filterProgram === e.program_id ? 'default' : 'outline'} onClick={() => setFilterProgram(e.program_id)}>
                  {e.program?.title}
                </Button>
              ))}
            </div>
            {available.isLoading ? <Skeleton className="h-24 w-full" />
              : filteredAvail.length === 0 ? <p className="text-center text-muted-foreground py-8 text-sm">Belum ada slot kosong.</p>
              : filteredAvail.map(s => {
                const en = activeEnrollment(s.program_id);
                const canBook = !s.program_id || !!en;
                return (
                  <Card key={s.id} className="p-3 flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <p className="font-semibold text-sm">{formatDate(s.start_time)}</p>
                      <p className="text-xs text-muted-foreground">{formatTime(s.start_time)} – {formatTime(s.end_time)}</p>
                      {s.program?.title && <Badge variant="outline" className="text-xs mt-1">{s.program.title}</Badge>}
                    </div>
                    <Button size="sm" disabled={!canBook || book.isPending} onClick={() => book.mutate({ slotId: s.id, enrollmentId: en?.id })}>
                      {canBook ? 'Booking' : 'Belum terdaftar'}
                    </Button>
                  </Card>
                );
              })
            }
          </TabsContent>

          <TabsContent value="riwayat" className="space-y-2">
            {myUpcoming.isLoading ? <Skeleton className="h-24 w-full" />
              : history.length === 0 ? <p className="text-center text-muted-foreground py-8 text-sm">Belum ada riwayat sesi.</p>
              : history.map((s: any) => (
                <Card key={s.id} className="p-3 opacity-80">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <p className="font-medium text-sm">{formatDate(s.start_time)} • {formatTime(s.start_time)}</p>
                      {s.program?.title && <Badge variant="secondary" className="text-xs mt-1">{s.program.title}</Badge>}
                    </div>
                    <Badge variant="secondary" className="text-xs">{s.status}</Badge>
                  </div>
                </Card>
              ))
            }
          </TabsContent>
        </Tabs>
      </div>
    </MemberLayout>
  );
};

export default MemberPrivateClass;
