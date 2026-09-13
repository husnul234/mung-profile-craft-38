import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MemberLayout } from '@/components/member/MemberLayout';
import { useLmsCourses, useMyEnrollments, useAllLmsLessons, useAllLmsProgress, type LmsCourse } from '@/hooks/useLms';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import {
  GraduationCap, BookOpen, Lock, CheckCircle2, ExternalLink,
  PlayCircle, Clock, Sparkles, ArrowRight, Search, Trophy, Layers, Filter
} from 'lucide-react';
import { cn } from '@/lib/utils';

const MemberLms = () => {
  const { data: courses, isLoading: loadingCourses } = useLmsCourses();
  const { data: enrolledIds, isLoading: loadingEnrolled } = useMyEnrollments();
  const { data: allLessons, isLoading: loadingLessons } = useAllLmsLessons();
  const { data: allProgress, isLoading: loadingProgress } = useAllLmsProgress();
  const navigate = useNavigate();

  const [lockedCourse, setLockedCourse] = useState<LmsCourse | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'in-progress' | 'completed' | 'locked'>('all');

  const isLoading = loadingCourses || loadingEnrolled || loadingLessons || loadingProgress;
  const enrolledSet = useMemo(() => new Set(enrolledIds || []), [enrolledIds]);

  // Statistik & kalkulasi kemajuan per kursus
  const courseStats = useMemo(() => {
    const statsMap: Record<string, { total: number; completed: number; percent: number; lastLessonId?: string; lastLessonTitle?: string; lastAccessedAt?: string }> = {};

    (courses || []).forEach(c => {
      const courseLessons = (allLessons || []).filter(l => l.course_id === c.id);
      const total = courseLessons.length;
      
      const courseProgressRows = (allProgress || []).filter(p => p.course_id === c.id);
      const completed = courseProgressRows.filter(p => p.is_completed).length;
      const percent = total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 0;

      // Cari materi terakhir yang diakses
      const sortedAccess = [...courseProgressRows].sort((a, b) => {
        const timeA = a.last_accessed_at ? new Date(a.last_accessed_at).getTime() : 0;
        const timeB = b.last_accessed_at ? new Date(b.last_accessed_at).getTime() : 0;
        return timeB - timeA;
      });

      let lastLessonId: string | undefined = undefined;
      let lastLessonTitle: string | undefined = undefined;
      let lastAccessedAt: string | undefined = undefined;

      if (sortedAccess.length > 0) {
        lastLessonId = sortedAccess[0].lesson_id;
        lastAccessedAt = sortedAccess[0].last_accessed_at || undefined;
        const found = courseLessons.find(l => l.id === lastLessonId);
        lastLessonTitle = found?.title;
      }

      // Jika belum pernah diakses tapi ada materi, fallback ke materi pertama
      if (!lastLessonId && courseLessons.length > 0) {
        lastLessonId = courseLessons[0].id;
        lastLessonTitle = courseLessons[0].title;
      }

      statsMap[c.id] = { total, completed, percent, lastLessonId, lastLessonTitle, lastAccessedAt };
    });

    return statsMap;
  }, [courses, allLessons, allProgress]);

  // Kursus yang terakhir diakses untuk Banner "Lanjutkan Belajar"
  const resumeCourse = useMemo(() => {
    const unlockedCourses = (courses || []).filter(c => c.is_active && enrolledSet.has(c.id));
    if (unlockedCourses.length === 0) return null;

    // Cari yang last_accessed_at paling baru
    let bestCourse: LmsCourse | null = null;
    let latestTime = 0;

    unlockedCourses.forEach(c => {
      const st = courseStats[c.id];
      if (st?.lastAccessedAt) {
        const t = new Date(st.lastAccessedAt).getTime();
        if (t > latestTime) {
          latestTime = t;
          bestCourse = c;
        }
      }
    });

    // Fallback: kursus unlocked pertama jika belum ada record access
    return bestCourse || unlockedCourses[0] || null;
  }, [courses, enrolledSet, courseStats]);

  // Filter list kursus
  const filteredCourses = useMemo(() => {
    return (courses || [])
      .filter(c => c.is_active)
      .filter(c => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return c.title.toLowerCase().includes(q) || (c.description && c.description.toLowerCase().includes(q));
      })
      .filter(c => {
        const isUnlocked = enrolledSet.has(c.id);
        const st = courseStats[c.id];
        const isFinished = isUnlocked && st?.total > 0 && st?.completed >= st?.total;

        if (activeTab === 'in-progress') return isUnlocked && !isFinished;
        if (activeTab === 'completed') return isFinished;
        if (activeTab === 'locked') return !isUnlocked;
        return true;
      });
  }, [courses, searchQuery, activeTab, enrolledSet, courseStats]);

  // Total summary ringkas
  const totalEnrolled = enrolledSet.size;
  const totalCompletedLessons = (allProgress || []).filter(p => p.is_completed).length;

  const handleClick = (course: LmsCourse) => {
    if (enrolledSet.has(course.id)) {
      navigate(`/member/lms/${course.id}`);
    } else {
      setLockedCourse(course);
    }
  };

  const handleResumeClick = (e: React.MouseEvent, course: LmsCourse) => {
    e.stopPropagation();
    const st = courseStats[course.id];
    if (st?.lastLessonId) {
      navigate(`/member/lms/${course.id}/${st.lastLessonId}`);
    } else {
      navigate(`/member/lms/${course.id}`);
    }
  };

  return (
    <MemberLayout>
      <div className="space-y-6 sm:space-y-8 max-w-7xl mx-auto pb-12">
        {/* Header Title & Intro */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Akademi & Kursus Saya
              </h1>
            </div>
            <p className="text-sm text-muted-foreground mt-1.5 ml-1">
              Akses materi pembelajaran interaktif, tingkatkan keahlian Anda, dan pantau kemajuan belajar.
            </p>
          </div>

          {/* Quick User Stats */}
          {!isLoading && (
            <div className="flex items-center gap-2 sm:gap-4 bg-muted/40 p-2 sm:p-2.5 rounded-xl border border-border">
              <div className="flex items-center gap-2 px-2.5 py-1">
                <BookOpen className="w-4 h-4 text-primary" />
                <div className="text-xs">
                  <span className="font-bold text-foreground">{totalEnrolled}</span>
                  <span className="text-muted-foreground ml-1">Kursus Aktif</span>
                </div>
              </div>
              <div className="w-[1px] h-6 bg-border" />
              <div className="flex items-center gap-2 px-2.5 py-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <div className="text-xs">
                  <span className="font-bold text-foreground">{totalCompletedLessons}</span>
                  <span className="text-muted-foreground ml-1">Materi Selesai</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* SMART HERO: Lanjutkan Belajar Banner */}
        {!isLoading && resumeCourse && (
          <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-7 shadow-sm">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/15 text-primary border border-primary/20">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Lanjutkan Belajar Terakhir</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                  {resumeCourse.title}
                </h2>
                <p className="text-sm text-muted-foreground line-clamp-1">
                  Materi: <span className="text-foreground font-medium">{courseStats[resumeCourse.id]?.lastLessonTitle || 'Mulai Belajar Materi Pertama'}</span>
                </p>

                {/* Progress bar inside resume card */}
                <div className="pt-2 max-w-md space-y-1.5">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Kemajuan Kursus</span>
                    <span className="font-semibold text-primary">
                      {courseStats[resumeCourse.id]?.percent || 0}% ({courseStats[resumeCourse.id]?.completed || 0}/{courseStats[resumeCourse.id]?.total || 0} Materi)
                    </span>
                  </div>
                  <Progress value={courseStats[resumeCourse.id]?.percent || 0} className="h-2 bg-muted [&>div]:bg-info" />
                </div>
              </div>

              <div className="flex sm:flex-shrink-0">
                <Button
                  size="lg"
                  onClick={(e) => handleResumeClick(e, resumeCourse)}
                  className="w-full sm:w-auto font-semibold gap-2 shadow-sm shadow-primary/20"
                >
                  <PlayCircle className="w-5 h-5" />
                  <span>Lanjut Belajar Sekarang</span>
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Tabs Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {[
              { key: 'all', label: 'Semua Kursus' },
              { key: 'in-progress', label: 'Sedang Dipelajari' },
              { key: 'completed', label: 'Selesai' },
              { key: 'locked', label: 'Katalog Lainnya' },
            ].map((tab) => (
              <Button
                key={tab.key}
                variant={activeTab === tab.key ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveTab(tab.key as any)}
                className={cn(
                  "rounded-full text-xs whitespace-nowrap h-8 px-3.5 transition-all",
                  activeTab === tab.key ? "font-semibold shadow-xs" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label}
              </Button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64 shrink-0">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Cari kursus..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 rounded-full text-xs bg-card"
            />
          </div>
        </div>

        {/* Main Courses Grid */}
        {isLoading ? (
          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border border-border rounded-2xl p-3 space-y-3 bg-card">
                <Skeleton className="aspect-video w-full rounded-xl" />
                <Skeleton className="h-5 w-3/4 rounded" />
                <Skeleton className="h-4 w-1/2 rounded" />
                <Skeleton className="h-2 w-full rounded-full mt-4" />
              </div>
            ))}
          </div>
        ) : filteredCourses.length > 0 ? (
          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => {
              const unlocked = enrolledSet.has(course.id);
              const st = courseStats[course.id] || { total: 0, completed: 0, percent: 0 };
              const isFinished = unlocked && st.total > 0 && st.completed >= st.total;

              return (
                <div
                  key={course.id}
                  onClick={() => handleClick(course)}
                  className={cn(
                    "group text-left border rounded-2xl overflow-hidden bg-card transition-all duration-300 flex flex-col cursor-pointer",
                    unlocked
                      ? "border-border hover:border-primary/50 hover:shadow-lg hover:-translate-y-1"
                      : "border-border/80 opacity-90 hover:opacity-100 hover:border-muted-foreground/40"
                  )}
                >
                  {/* Image & Badges */}
                  <div className="relative aspect-video bg-muted overflow-hidden">
                    {course.image_url ? (
                      <img
                        src={course.image_url}
                        alt={course.title}
                        className={cn(
                          "w-full h-full object-cover transition-transform duration-500 group-hover:scale-105",
                          !unlocked && "filter grayscale-[25%] opacity-70"
                        )}
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 via-primary/10 to-background">
                        <BookOpen className="w-12 h-12 text-primary/60" />
                      </div>
                    )}

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-60" />

                    {/* Top Status Badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      {unlocked ? (
                        isFinished ? (
                          <Badge className="bg-emerald-600 text-white font-medium gap-1 text-[11px] shadow-sm">
                            <Trophy className="w-3 h-3" /> Selesai 100%
                          </Badge>
                        ) : (
                          <Badge className="bg-info text-white font-medium gap-1 text-[11px] shadow-sm">
                            <CheckCircle2 className="w-3 h-3" /> Akses Aktif
                          </Badge>
                        )
                      ) : (
                        <Badge variant="secondary" className="gap-1 bg-secondary text-secondary-foreground shadow-sm border border-border">
                          <Lock className="w-3 h-3 text-warning" /> Terkunci
                        </Badge>
                      )}

                      {course.level && (
                        <Badge variant="outline" className="bg-background text-[10px] border-border font-normal">
                          {course.level}
                        </Badge>
                      )}
                    </div>

                    {/* Lock Center Icon */}
                    {!unlocked && (
                      <div className="absolute inset-0 flex items-center justify-center bg-background/80">
                        <div className="rounded-full bg-background p-3 shadow-sm border border-border text-muted-foreground group-hover:text-primary transition-colors">
                          <Lock className="w-6 h-6" />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1.5">
                      <h3 className="font-bold text-foreground text-base sm:text-lg line-clamp-2 group-hover:text-primary transition-colors">
                        {course.title}
                      </h3>
                      {course.description && (
                        <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                          {course.description}
                        </p>
                      )}
                    </div>

                    {/* Meta info & Progress Bar */}
                    <div className="pt-2 border-t border-border/60 space-y-2.5">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-primary" />
                          <span>{st.total} Materi</span>
                        </div>
                        {course.estimated_duration && (
                          <div className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{course.estimated_duration}</span>
                          </div>
                        )}
                      </div>

                      {unlocked ? (
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-muted-foreground">Progres:</span>
                            <span className="font-semibold text-foreground">
                              {st.percent}% ({st.completed}/{st.total})
                            </span>
                          </div>
                          <Progress
                            value={st.percent}
                            className={cn("h-1.5 bg-muted [&>div]:bg-info", isFinished && "[&>div]:bg-success")}
                          />
                        </div>
                      ) : (
                        <p className="text-[11px] text-amber-500/90 font-medium">
                          Buka akses untuk mulai belajar
                        </p>
                      )}
                    </div>

                    {/* Action Button */}
                    <Button
                      variant={unlocked ? (isFinished ? 'outline' : 'default') : 'secondary'}
                      size="sm"
                      className="w-full font-medium text-xs rounded-xl"
                      onClick={(e) => {
                        if (unlocked) {
                          handleResumeClick(e, course);
                        }
                      }}
                    >
                      {unlocked ? (
                        isFinished ? (
                          <>Ulangi Materi <ArrowRight className="w-3.5 h-3.5 ml-1" /></>
                        ) : st.completed > 0 ? (
                          <>Lanjutkan Belajar <PlayCircle className="w-3.5 h-3.5 ml-1" /></>
                        ) : (
                          <>Mulai Kursus <ArrowRight className="w-3.5 h-3.5 ml-1" /></>
                        )
                      ) : (
                        <>Lihat Detail Akses <Lock className="w-3.5 h-3.5 ml-1" /></>
                      )}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-border bg-card/50 space-y-3">
            <BookOpen className="w-12 h-12 mx-auto text-muted-foreground/60" />
            <h3 className="font-semibold text-foreground text-base">Tidak ada kursus yang ditemukan</h3>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mx-auto">
              Coba sesuaikan kata kunci pencarian atau ubah tab filter di atas.
            </p>
            {searchQuery && (
              <Button variant="outline" size="sm" onClick={() => setSearchQuery('')} className="mt-2 text-xs">
                Reset Pencarian
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Dialog Akses Terkunci */}
      <Dialog open={!!lockedCourse} onOpenChange={(o) => !o && setLockedCourse(null)}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <div className="mx-auto w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-2 border border-amber-500/20">
              <Lock className="w-6 h-6" />
            </div>
            <DialogTitle className="text-center text-lg">Akses Kursus Terkunci</DialogTitle>
            <DialogDescription className="text-center pt-2 text-sm leading-relaxed">
              Kursus <strong className="text-foreground">"{lockedCourse?.title}"</strong> saat ini belum tersedia di akun Anda.
              <br className="hidden sm:inline" /> Dapatkan akses atau upgrade langganan Anda untuk membuka semua materi dan video di kursus ini.
            </DialogDescription>
          </DialogHeader>

          {lockedCourse?.description && (
            <div className="bg-muted/40 p-3 rounded-xl border border-border text-xs text-muted-foreground max-h-28 overflow-y-auto">
              {lockedCourse.description}
            </div>
          )}

          <DialogFooter className="sm:justify-center gap-2 pt-2">
            <Button variant="outline" onClick={() => setLockedCourse(null)} className="rounded-xl text-xs">
              Kembali
            </Button>
            {lockedCourse?.sale_url ? (
              <Button asChild className="rounded-xl text-xs font-semibold">
                <a href={lockedCourse.sale_url} target="_blank" rel="noopener noreferrer">
                  Dapatkan Akses Sekarang <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
                </a>
              </Button>
            ) : (
              <Button disabled className="rounded-xl text-xs">
                Segera Hadir
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MemberLayout>
  );
};

export default MemberLms;
