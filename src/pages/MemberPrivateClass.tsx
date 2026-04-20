import { useMemo, useState } from 'react';
import { MemberLayout } from '@/components/member/MemberLayout';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { useMyEnrollments } from '@/hooks/usePrivateClassEnrollments';
import { useMemberSlots } from '@/hooks/usePrivateClassSlots';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Calendar as CalendarIcon, Clock, Video, FileText, GraduationCap, ChevronDown, History, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const formatTime = (iso: string) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const MemberPrivateClass = () => {
  const { profile } = useMemberAuth();
  const memberId = profile?.id;
  const { data: enrollments = [], isLoading: loadingEn } = useMyEnrollments(memberId);
  const { myUpcoming, available, book } = useMemberSlots(memberId);
  const [filterProgram, setFilterProgram] = useState<string | null>(null);
  const [bookingDate, setBookingDate] = useState<Date>(new Date());
  const [historyOpen, setHistoryOpen] = useState(false);

  const now = new Date();
  const upcoming = useMemo(
    () => (myUpcoming.data ?? [])
      .filter(s => new Date(s.end_time) >= now && s.status !== 'cancelled' && s.status !== 'completed')
      .sort((a, b) => a.start_time.localeCompare(b.start_time)),
    [myUpcoming.data]
  );
  const history = useMemo(
    () => (myUpcoming.data ?? [])
      .filter(s => new Date(s.end_time) < now || s.status === 'completed')
      .sort((a, b) => b.start_time.localeCompare(a.start_time)),
    [myUpcoming.data]
  );

  const activeEnrollments = enrollments.filter((e: any) => e.status === 'active');
  const totalRemaining = activeEnrollments.reduce((sum: number, e: any) => sum + (e.sessions_remaining || 0), 0);

  const activeEnrollment = (programId?: string | null) =>
    enrollments.find((e: any) => e.program_id === programId && e.status === 'active' && e.sessions_remaining > 0);

  const filteredAvail = useMemo(() => {
    const list = available.data ?? [];
    return list.filter(s => {
      if (filterProgram && s.program_id !== filterProgram) return false;
      return true;
    });
  }, [available.data, filterProgram]);

  const availDatesModifier = useMemo(
    () => filteredAvail.map(s => new Date(s.start_time)),
    [filteredAvail]
  );

  const slotsOnPickedDate = useMemo(
    () => filteredAvail.filter(s => sameDay(new Date(s.start_time), bookingDate))
      .sort((a, b) => a.start_time.localeCompare(b.start_time)),
    [filteredAvail, bookingDate]
  );

  return (
    <MemberLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <GraduationCap className="w-6 h-6 text-primary" />
            <h1 className="text-xl md:text-2xl font-bold">Sesi Privat 1-on-1</h1>
          </div>
          {loadingEn ? (
            <Skeleton className="h-4 w-64" />
          ) : enrollments.length > 0 ? (
            <p className="text-sm text-muted-foreground">
              Anda terdaftar di <strong className="text-foreground">{activeEnrollments.length}</strong> program aktif •
              Total sisa <strong className="text-foreground">{totalRemaining}</strong> sesi
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">Belum terdaftar di program apapun. Hubungi admin untuk mendaftar.</p>
          )}
        </div>

        {/* Program cards */}
        {!loadingEn && enrollments.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {enrollments.map((e: any) => (
              <Card key={e.id} className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-sm leading-tight">{e.program?.title}</p>
                  <Badge variant={e.status === 'active' ? 'default' : 'secondary'} className="text-xs shrink-0">{e.status}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Sisa <strong className="text-foreground">{e.sessions_remaining}</strong> / {e.program?.total_sessions} sesi
                </p>
              </Card>
            ))}
          </div>
        )}

        {/* SECTION 1: Sesi Saya Mendatang */}
        <section className="space-y-3">
          <h2 className="text-base font-semibold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" /> Sesi Saya Mendatang
          </h2>
          {myUpcoming.isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : upcoming.length === 0 ? (
            <Card className="p-6 text-center border-dashed">
              <p className="text-sm text-muted-foreground">Belum ada sesi terjadwal.</p>
              <p className="text-xs text-muted-foreground mt-1">Pilih slot di bawah untuk booking sesi baru.</p>
            </Card>
          ) : (
            <div className="space-y-2">
              {upcoming.map((s: any) => (
                <Card key={s.id} className="p-4">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold flex items-center gap-2"><CalendarIcon className="w-4 h-4 text-primary" />{formatDate(s.start_time)}</p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1"><Clock className="w-3.5 h-3.5" />{formatTime(s.start_time)} – {formatTime(s.end_time)} WIB</p>
                      {s.program?.title && <Badge variant="outline" className="text-xs mt-2">{s.program.title}</Badge>}
                      {s.notes && <p className="text-xs text-muted-foreground mt-2">{s.notes}</p>}
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      <Button asChild={!!s.meet_link} size="sm" disabled={!s.meet_link} className="min-w-[140px]">
                        {s.meet_link ? (
                          <a href={s.meet_link} target="_blank" rel="noreferrer"><Video className="w-3.5 h-3.5 mr-1.5" />Join Google Meet</a>
                        ) : (
                          <span><Video className="w-3.5 h-3.5 mr-1.5" />Link belum tersedia</span>
                        )}
                      </Button>
                      {s.materials_url && (
                        <Button asChild size="sm" variant="outline">
                          <a href={s.materials_url} target="_blank" rel="noreferrer"><FileText className="w-3.5 h-3.5 mr-1.5" />Materi</a>
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* SECTION 2: Booking Slot Baru */}
        <section className="space-y-3">
          <h2 className="text-base font-semibold flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-primary" /> Booking Slot Baru
          </h2>

          {/* Filter program */}
          {activeEnrollments.length > 0 && (
            <div className="flex gap-2 flex-wrap">
              <Button size="sm" variant={!filterProgram ? 'default' : 'outline'} onClick={() => setFilterProgram(null)}>Semua program</Button>
              {activeEnrollments.map((e: any) => (
                <Button key={e.id} size="sm" variant={filterProgram === e.program_id ? 'default' : 'outline'} onClick={() => setFilterProgram(e.program_id)}>
                  {e.program?.title}
                </Button>
              ))}
            </div>
          )}

          {available.isLoading ? (
            <Skeleton className="h-48 w-full" />
          ) : (available.data ?? []).length === 0 ? (
            <Card className="p-6 text-center border-dashed">
              <p className="text-sm text-muted-foreground">Guru belum membuka slot baru.</p>
              <p className="text-xs text-muted-foreground mt-1">Cek lagi nanti ya.</p>
            </Card>
          ) : (
            <div className="grid lg:grid-cols-[auto_1fr] gap-4">
              <Card className="p-2 lg:p-3 w-fit mx-auto lg:mx-0">
                <Calendar
                  mode="single"
                  selected={bookingDate}
                  onSelect={d => d && setBookingDate(d)}
                  modifiers={{ hasSlot: availDatesModifier }}
                  modifiersClassNames={{
                    hasSlot: 'relative after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1.5 after:h-1.5 after:rounded-full after:bg-emerald-500',
                  }}
                  className="pointer-events-auto"
                />
                <p className="text-xs text-muted-foreground mt-2 px-2 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Tanggal dengan slot tersedia
                </p>
              </Card>

              <div className="space-y-2 min-w-0">
                <p className="text-sm font-medium">
                  Slot pada {bookingDate.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}
                </p>
                {slotsOnPickedDate.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-6 text-center border border-dashed rounded-lg">
                    Tidak ada slot kosong di tanggal ini.
                  </p>
                ) : (
                  slotsOnPickedDate.map(s => {
                    const en = activeEnrollment(s.program_id);
                    const canBook = !s.program_id || !!en;
                    return (
                      <Card key={s.id} className={cn('p-3 flex items-center justify-between gap-2 flex-wrap', !canBook && 'opacity-70')}>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{formatTime(s.start_time)} – {formatTime(s.end_time)}</p>
                          {s.program?.title && <Badge variant="outline" className="text-xs mt-1">{s.program.title}</Badge>}
                        </div>
                        <Button size="sm" disabled={!canBook || book.isPending} onClick={() => book.mutate({ slotId: s.id, enrollmentId: en?.id })}>
                          {canBook ? 'Book Sesi' : 'Belum terdaftar'}
                        </Button>
                      </Card>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </section>

        {/* SECTION 3: Riwayat (collapsible) */}
        {history.length > 0 && (
          <Collapsible open={historyOpen} onOpenChange={setHistoryOpen}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <History className="w-4 h-4" /> Riwayat Sesi ({history.length})
                </span>
                <ChevronDown className={cn('w-4 h-4 transition-transform', historyOpen && 'rotate-180')} />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-2 mt-2">
              {history.map((s: any) => (
                <Card key={s.id} className="p-3 opacity-80">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <p className="font-medium text-sm">{formatDate(s.start_time)} • {formatTime(s.start_time)}</p>
                      {s.program?.title && <Badge variant="secondary" className="text-xs mt-1">{s.program.title}</Badge>}
                    </div>
                    <Badge variant="secondary" className="text-xs">{s.status}</Badge>
                  </div>
                </Card>
              ))}
            </CollapsibleContent>
          </Collapsible>
        )}
      </div>
    </MemberLayout>
  );
};

export default MemberPrivateClass;
