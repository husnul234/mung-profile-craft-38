import React, { useState } from 'react';
import {
  CheckCircle2, Circle, Clock, Flame, Rocket, Target, Settings,
  AlertCircle, Calendar, Layers, Video, FileText, ArrowRight, Sparkles, Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { type LmsModule, type LmsLesson } from '@/hooks/useLms';

interface CourseProductionTrackerProps {
  courseTitle: string;
  modules: LmsModule[];
  lessons: LmsLesson[];
  lessonsPercent: number;
  completedLessonsCount: number;
  totalLessonsPlanned: number;
  completedModulesCount: number;
  totalModules: number;
  daysUntilLaunch: number | null;
  isLaunchOverdue: boolean;
  effectiveLaunchDate: string | null;
  motivationalMessage: string;
  isLessonCompleted: (id: string) => boolean;
  isModuleCompleted: (mod: LmsModule) => boolean;
  onToggleLesson: (id: string, force?: boolean) => void;
  onSelectLesson: (lesson: LmsLesson) => void;
  onUpdateTargetConfig: (updates: { target_lessons_count?: number | null; target_launch_date?: string | null }) => void;
}

export function CourseProductionTracker({
  courseTitle,
  modules,
  lessons,
  lessonsPercent,
  completedLessonsCount,
  totalLessonsPlanned,
  completedModulesCount,
  totalModules,
  daysUntilLaunch,
  isLaunchOverdue,
  effectiveLaunchDate,
  motivationalMessage,
  isLessonCompleted,
  isModuleCompleted,
  onToggleLesson,
  onSelectLesson,
  onUpdateTargetConfig,
}: CourseProductionTrackerProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'pending' | 'completed' | 'settings'>('pending');

  // Local state for settings inside modal
  const [localTargetCount, setLocalTargetCount] = useState<string>(
    totalLessonsPlanned > lessons.length ? String(totalLessonsPlanned) : ''
  );
  const [localLaunchDate, setLocalLaunchDate] = useState<string>(
    effectiveLaunchDate ? effectiveLaunchDate.substring(0, 16) : ''
  );

  const pendingLessons = lessons.filter(l => !isLessonCompleted(l.id));
  const completedLessons = lessons.filter(l => isLessonCompleted(l.id));

  // Visual color for progress bar & percent
  const getProgressColorClass = (pct: number) => {
    if (pct >= 85) return 'from-emerald-500 to-teal-400 text-emerald-500';
    if (pct >= 50) return 'from-amber-500 to-emerald-400 text-amber-500';
    if (pct >= 25) return 'from-orange-500 to-amber-400 text-orange-500';
    return 'from-rose-500 to-orange-400 text-rose-500';
  };

  const handleSaveSettings = () => {
    const count = localTargetCount ? parseInt(localTargetCount, 10) : null;
    onUpdateTargetConfig({
      target_lessons_count: count && !isNaN(count) && count > 0 ? count : null,
      target_launch_date: localLaunchDate || null,
    });
    setDialogOpen(false);
  };

  return (
    <div className="relative overflow-hidden rounded-xl border border-border/80 bg-gradient-to-r from-card/90 via-card to-background p-4 sm:p-5 shadow-sm transition-all hover:shadow-md mb-6">
      {/* Background subtle glow */}
      <div
        className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full blur-3xl opacity-15"
        style={{
          background: lessonsPercent >= 80 ? '#10b981' : lessonsPercent >= 40 ? '#f59e0b' : '#ef4444'
        }}
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Left Section: Stats & Progress Bar */}
        <div className="space-y-3 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="text-[11px] font-semibold bg-primary/5 border-primary/20 text-primary gap-1 py-0.5">
              <Target className="w-3.5 h-3.5 text-primary" />
              Creator Production Progress
            </Badge>

            {/* Launch Countdown Pill */}
            {daysUntilLaunch !== null && (
              <Badge
                variant="outline"
                className={`text-[11px] font-medium gap-1 py-0.5 ${
                  isLaunchOverdue
                    ? 'border-rose-500/40 text-rose-600 bg-rose-500/10'
                    : daysUntilLaunch <= 3
                    ? 'border-amber-500/40 text-amber-600 bg-amber-500/10 font-bold animate-pulse'
                    : 'border-blue-500/30 text-blue-600 bg-blue-500/10'
                }`}
              >
                <Rocket className="w-3.5 h-3.5" />
                {isLaunchOverdue
                  ? `Terlewati ${Math.abs(daysUntilLaunch)} Hari dari Target Launch`
                  : daysUntilLaunch === 0
                  ? '🚀 Hari Ini Target Launch!'
                  : `Kurang ${daysUntilLaunch} Hari Menuju Launch`}
              </Badge>
            )}

            <span className="text-[11px] text-muted-foreground hidden sm:inline">• Hanya Anda yang melihat ini</span>
          </div>

          <div className="flex items-baseline gap-3">
            <span className={`text-3xl sm:text-4xl font-black tracking-tight ${getProgressColorClass(lessonsPercent).split(' ').pop()}`}>
              {lessonsPercent}%
            </span>
            <span className="text-sm font-semibold text-foreground">
              Siap Peluncuran
            </span>
            <span className="text-xs text-muted-foreground ml-auto sm:ml-0 font-medium">
              ({completedLessonsCount} dari {totalLessonsPlanned} Materi • {completedModulesCount}/{totalModules} Modul Tuntas)
            </span>
          </div>

          {/* Progress Bar with vibrant gradient */}
          <div className="space-y-1.5">
            <div className="w-full h-3 bg-muted rounded-full overflow-hidden p-0.5 border border-border/50">
              <div
                className={`h-full rounded-full transition-all duration-700 ease-out bg-gradient-to-r ${getProgressColorClass(lessonsPercent).split(' ')[0]} ${getProgressColorClass(lessonsPercent).split(' ')[1]}`}
                style={{ width: `${Math.max(lessonsPercent, 2)}%` }}
              />
            </div>
            
            {/* Dynamic Motivational Callout */}
            <p className="text-xs text-muted-foreground flex items-center gap-1.5 pt-0.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>{motivationalMessage}</span>
            </p>
          </div>
        </div>

        {/* Right Section: Action Buttons */}
        <div className="flex items-center gap-2 shrink-0 self-start lg:self-center pt-2 lg:pt-0">
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-9 gap-1.5 border-primary/30 hover:border-primary hover:bg-primary/5 text-xs font-semibold shadow-sm"
              >
                <Layers className="w-4 h-4 text-primary" />
                Audit Kesiapan Kelas
                {pendingLessons.length > 0 && (
                  <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-[10px] bg-amber-500/15 text-amber-600 border border-amber-500/30">
                    {pendingLessons.length} Pending
                  </Badge>
                )}
              </Button>
            </DialogTrigger>

            <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col p-0 overflow-hidden">
              <DialogHeader className="p-5 pb-3 border-b bg-muted/20">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <DialogTitle className="text-base sm:text-lg font-bold flex items-center gap-2">
                      <Target className="w-5 h-5 text-primary" />
                      Audit Kesiapan Materi & Peluncuran
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                      Pantau materi yang telah siap dan materi yang masih perlu Anda kerjakan sebelum launch.
                    </DialogDescription>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-3">
                  <div className="bg-background border rounded-lg p-2.5 text-center">
                    <span className="text-[11px] text-muted-foreground block">Progres Materi</span>
                    <span className="text-lg font-bold text-primary">{lessonsPercent}%</span>
                    <span className="text-[10px] text-muted-foreground block">{completedLessonsCount}/{totalLessonsPlanned} Selesai</span>
                  </div>
                  <div className="bg-background border rounded-lg p-2.5 text-center">
                    <span className="text-[11px] text-muted-foreground block">Modul Tuntas</span>
                    <span className="text-lg font-bold text-foreground">{completedModulesCount}/{totalModules}</span>
                    <span className="text-[10px] text-muted-foreground block">Modul Silabus</span>
                  </div>
                  <div className="bg-background border rounded-lg p-2.5 text-center">
                    <span className="text-[11px] text-muted-foreground block">Target Launch</span>
                    <span className={`text-base font-bold block truncate ${daysUntilLaunch !== null && daysUntilLaunch <= 3 ? 'text-amber-500' : 'text-foreground'}`}>
                      {daysUntilLaunch !== null ? `${daysUntilLaunch} Hari Lagi` : 'Belum Diset'}
                    </span>
                    <span className="text-[10px] text-muted-foreground block truncate">
                      {effectiveLaunchDate ? new Date(effectiveLaunchDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : 'Set tanggal'}
                    </span>
                  </div>
                </div>
              </DialogHeader>

              <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)} className="flex-1 flex flex-col min-h-0">
                <div className="px-5 pt-3 border-b bg-background">
                  <TabsList className="grid grid-cols-3 w-full">
                    <TabsTrigger value="pending" className="text-xs gap-1.5">
                      <Circle className="w-3.5 h-3.5 text-amber-500" />
                      Belum Selesai ({pendingLessons.length})
                    </TabsTrigger>
                    <TabsTrigger value="completed" className="text-xs gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      Selesai ({completedLessons.length})
                    </TabsTrigger>
                    <TabsTrigger value="settings" className="text-xs gap-1.5">
                      <Settings className="w-3.5 h-3.5 text-muted-foreground" />
                      Target & Jadwal
                    </TabsTrigger>
                  </TabsList>
                </div>

                <div className="flex-1 overflow-y-auto p-5">
                  {/* Tab Belum Selesai */}
                  <TabsContent value="pending" className="m-0 space-y-2">
                    {pendingLessons.length === 0 ? (
                      <div className="text-center py-10 space-y-2">
                        <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                        <h4 className="font-bold text-base">Semua Materi Sudah Selesai!</h4>
                        <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                          Luar biasa! Seluruh materi kursus telah Anda tandai selesai. Kelas sudah siap dipublikasikan ke siswa.
                        </p>
                      </div>
                    ) : (
                      pendingLessons.map(lesson => {
                        const mod = modules.find(m => m.id === lesson.module_id);
                        return (
                          <div
                            key={lesson.id}
                            className="flex items-center justify-between p-3 rounded-lg border bg-card/60 hover:bg-muted/40 transition-colors gap-3"
                          >
                            <div className="flex items-start gap-2.5 min-w-0">
                              <button
                                type="button"
                                onClick={() => onToggleLesson(lesson.id, true)}
                                className="mt-0.5 text-muted-foreground hover:text-emerald-500 transition-colors shrink-0"
                                title="Klik untuk tandai selesai"
                              >
                                <Circle className="w-4 h-4 text-muted-foreground hover:text-emerald-500" />
                              </button>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  {lesson.content_type === 'video' ? (
                                    <Video className="w-3.5 h-3.5 text-primary shrink-0" />
                                  ) : (
                                    <FileText className="w-3.5 h-3.5 text-primary shrink-0" />
                                  )}
                                  <p className="font-semibold text-xs sm:text-sm truncate">
                                    {lesson.title || 'Materi Tanpa Judul'}
                                  </p>
                                </div>
                                <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                                  {mod?.title || 'Tanpa Modul'} {!lesson.is_active && '• Draft'}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs px-2.5 gap-1 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/10"
                                onClick={() => onToggleLesson(lesson.id, true)}
                              >
                                <Check className="w-3 h-3" /> Tandai Selesai
                              </Button>
                              <Button
                                size="sm"
                                variant="default"
                                className="h-7 text-xs px-2.5 gap-1"
                                onClick={() => {
                                  onSelectLesson(lesson);
                                  setDialogOpen(false);
                                }}
                              >
                                Kerjakan <ArrowRight className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </TabsContent>

                  {/* Tab Selesai */}
                  <TabsContent value="completed" className="m-0 space-y-2">
                    {completedLessons.length === 0 ? (
                      <div className="text-center py-10 space-y-2 text-muted-foreground">
                        <Circle className="w-10 h-10 opacity-30 mx-auto" />
                        <p className="text-xs">Belum ada materi yang ditandai selesai.</p>
                      </div>
                    ) : (
                      completedLessons.map(lesson => {
                        const mod = modules.find(m => m.id === lesson.module_id);
                        return (
                          <div
                            key={lesson.id}
                            className="flex items-center justify-between p-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5 gap-3"
                          >
                            <div className="flex items-start gap-2.5 min-w-0">
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                              <div className="min-w-0">
                                <p className="font-semibold text-xs sm:text-sm truncate">
                                  {lesson.title || 'Materi Tanpa Judul'}
                                </p>
                                <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                                  {mod?.title || 'Tanpa Modul'}
                                </p>
                              </div>
                            </div>

                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 text-xs text-muted-foreground hover:text-foreground shrink-0"
                              onClick={() => onToggleLesson(lesson.id, false)}
                              title="Batalkan tanda selesai"
                            >
                              Batal Selesai
                            </Button>
                          </div>
                        );
                      })
                    )}
                  </TabsContent>

                  {/* Tab Target & Jadwal */}
                  <TabsContent value="settings" className="m-0 space-y-4">
                    <div className="space-y-4 bg-muted/10 p-4 rounded-xl border">
                      <div>
                        <Label className="text-xs font-semibold">Target Tanggal & Jam Peluncuran (Launch Date)</Label>
                        <Input
                          type="datetime-local"
                          value={localLaunchDate}
                          onChange={e => setLocalLaunchDate(e.target.value)}
                          className="mt-1 text-sm"
                        />
                        <p className="text-[11px] text-muted-foreground mt-1">
                          Digunakan untuk menghitung sisa hari peluncuran dan membakar semangat menyelesaikan modul.
                        </p>
                      </div>

                      {/* Presets */}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-[11px] text-muted-foreground">Preset Cepat:</span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-6 text-[11px] px-2 rounded-md"
                          onClick={() => {
                            const d = new Date();
                            d.setDate(d.getDate() + 3);
                            setLocalLaunchDate(d.toISOString().substring(0, 16));
                          }}
                        >
                          +3 Hari
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-6 text-[11px] px-2 rounded-md"
                          onClick={() => {
                            const d = new Date();
                            d.setDate(d.getDate() + 7);
                            setLocalLaunchDate(d.toISOString().substring(0, 16));
                          }}
                        >
                          +7 Hari
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-6 text-[11px] px-2 rounded-md"
                          onClick={() => {
                            const d = new Date();
                            const endMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 0);
                            setLocalLaunchDate(endMonth.toISOString().substring(0, 16));
                          }}
                        >
                          Akhir Bulan
                        </Button>
                      </div>

                      <div className="pt-2 border-t">
                        <Label className="text-xs font-semibold">Target Total Materi yang Direncanakan (Opsional)</Label>
                        <Input
                          type="number"
                          value={localTargetCount}
                          onChange={e => setLocalTargetCount(e.target.value)}
                          placeholder={`Otomatis mengikuti jumlah materi saat ini (${lessons.length})`}
                          className="mt-1 text-sm"
                        />
                        <p className="text-[11px] text-muted-foreground mt-1">
                          Jika Anda menargetkan misal 20 materi tapi baru menulis 8, persentase akan dihitung dari 20 materi (40%). Kosongkan untuk menghitung otomatis dari jumlah materi yang ada ({lessons.length}).
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <Button onClick={handleSaveSettings} size="sm">
                        Simpan Target Peluncuran
                      </Button>
                    </div>
                  </TabsContent>
                </div>
              </Tabs>
            </DialogContent>
          </Dialog>

          {/* Quick Target Settings Icon Button */}
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 text-muted-foreground hover:text-foreground"
            onClick={() => {
              setActiveTab('settings');
              setDialogOpen(true);
            }}
            title="Atur Target Peluncuran"
          >
            <Calendar className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
