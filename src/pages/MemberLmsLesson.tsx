import React, { useMemo, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MemberLayout } from '@/components/member/MemberLayout';
import {
  useLmsCourses, useLmsLessons, useLmsModules,
  useCourseProgress, useToggleLessonComplete, useRecordLessonAccess,
  type LmsLesson, type LmsModule
} from '@/hooks/useLms';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import {
  ArrowLeft, ArrowRight, Copy, Check, Video, FileText,
  ChevronDown, ChevronRight, FolderOpen, Menu, BookOpen,
  CheckCircle2, Circle, PanelLeftClose, PanelLeftOpen,
  Clock, Download, Paperclip, StickyNote, PlayCircle,
  Trophy, Layers, Sparkles, AlertCircle, Terminal, Code2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { parsePromptLessonContent, downloadPromptAsTxt, downloadAllPromptsPack } from '@/lib/lmsPromptHelper';
import { sanitizeHtml } from '@/lib/sanitizeHtml';
import { LessonContentRenderer } from '@/components/video-gallery/LessonContentRenderer';

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtube.com') && u.searchParams.get('v')) {
      return `https://www.youtube.com/embed/${u.searchParams.get('v')}`;
    }
    if (u.hostname === 'youtu.be') return `https://www.youtube.com/embed${u.pathname}`;
    if (url.includes('/embed/')) return url;
  } catch {}
  return url;
}

function stripHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent || '';
}

function buildFlatOrder(modules: LmsModule[], lessons: LmsLesson[]): LmsLesson[] {
  const result: LmsLesson[] = [];
  const activeModules = modules.filter(m => m.is_active).sort((a, b) => a.order_index - b.order_index);
  for (const m of activeModules) {
    const materi = lessons
      .filter(l => l.module_id === m.id && !l.parent_lesson_id && l.is_active)
      .sort((a, b) => a.order_index - b.order_index);
    for (const mt of materi) {
      result.push(mt);
      const subs = lessons
        .filter(l => l.parent_lesson_id === mt.id && l.is_active)
        .sort((a, b) => a.order_index - b.order_index);
      result.push(...subs);
    }
  }
  return result;
}

function hasLessonContent(l: LmsLesson) {
  return (l.content && l.content.trim() !== '' && l.content !== '<p></p>') ||
    (l.content_type === 'video' && !!l.video_url);
}

// ===== Interactive Curriculum Navigation Tree =====
function CourseNavTree({
  modules,
  lessons,
  courseId,
  currentLessonId,
  completedLessonIds,
  onPick,
  onToggleComplete,
}: {
  modules: LmsModule[];
  lessons: LmsLesson[];
  courseId: string;
  currentLessonId?: string;
  completedLessonIds: Set<string>;
  onPick: (lessonId: string) => void;
  onToggleComplete?: (e: React.MouseEvent, lessonId: string, isCompleted: boolean) => void;
}) {
  const activeModules = modules.filter(m => m.is_active).sort((a, b) => a.order_index - b.order_index);

  const initialExpandedModules = new Set<string>();
  const initialExpandedMateri = new Set<string>();

  if (currentLessonId) {
    const cur = lessons.find(l => l.id === currentLessonId);
    if (cur) {
      if (cur.module_id) initialExpandedModules.add(cur.module_id);
      if (cur.parent_lesson_id) {
        initialExpandedMateri.add(cur.parent_lesson_id);
        const parent = lessons.find(l => l.id === cur.parent_lesson_id);
        if (parent?.module_id) initialExpandedModules.add(parent.module_id);
      }
    }
  }
  if (!currentLessonId) activeModules.forEach(m => initialExpandedModules.add(m.id));

  const [expandedModules, setExpandedModules] = useState<Set<string>>(initialExpandedModules);
  const [expandedMateri, setExpandedMateri] = useState<Set<string>>(initialExpandedMateri);

  useEffect(() => {
    if (!currentLessonId) return;
    const cur = lessons.find(l => l.id === currentLessonId);
    if (!cur) return;
    setExpandedModules(prev => {
      const n = new Set(prev);
      if (cur.module_id) n.add(cur.module_id);
      const parent = cur.parent_lesson_id ? lessons.find(l => l.id === cur.parent_lesson_id) : null;
      if (parent?.module_id) n.add(parent.module_id);
      return n;
    });
    if (cur.parent_lesson_id) {
      setExpandedMateri(prev => {
        const n = new Set(prev);
        n.add(cur.parent_lesson_id!);
        return n;
      });
    }
  }, [currentLessonId, lessons]);

  const toggleModule = (id: string) => setExpandedModules(p => {
    const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n;
  });
  const toggleMateri = (id: string) => setExpandedMateri(p => {
    const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n;
  });

  if (activeModules.length === 0) {
    return <p className="text-sm text-muted-foreground p-3">Belum ada modul pada kursus ini.</p>;
  }

  return (
    <div className="space-y-2.5">
      {activeModules.map((m, mi) => {
        const open = expandedModules.has(m.id);
        const materi = lessons
          .filter(l => l.module_id === m.id && !l.parent_lesson_id && l.is_active)
          .sort((a, b) => a.order_index - b.order_index);

        // Hitung total materi di modul ini & yang sudah selesai
        const allModuleLessons = lessons.filter(l => l.module_id === m.id && l.is_active);
        const completedInModule = allModuleLessons.filter(l => completedLessonIds.has(l.id)).length;
        const isModuleDone = allModuleLessons.length > 0 && completedInModule === allModuleLessons.length;

        return (
          <div key={m.id} className="border border-border/80 rounded-xl overflow-hidden bg-card/60 shadow-2xs">
            <button
              type="button"
              onClick={() => toggleModule(m.id)}
              className="w-full flex items-center justify-between gap-2 px-3 py-2.5 bg-muted/40 hover:bg-muted/70 text-left transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                {open ? <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" /> : <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />}
                <FolderOpen className={cn("w-4 h-4 shrink-0", isModuleDone ? "text-emerald-500" : "text-primary")} />
                <span className="text-xs sm:text-sm font-semibold text-foreground truncate">
                  Modul {mi + 1}: {m.title}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[10px] text-muted-foreground font-medium px-1.5 py-0.5 rounded bg-background/80 border border-border/50">
                  {completedInModule}/{allModuleLessons.length}
                </span>
              </div>
            </button>

            {open && (
              <div className="divide-y divide-border/60">
                {materi.length === 0 ? (
                  <p className="px-3 py-2 text-xs text-muted-foreground">Belum ada materi di modul ini.</p>
                ) : (
                  materi.map((mt, mti) => {
                    const subs = lessons
                      .filter(l => l.parent_lesson_id === mt.id && l.is_active)
                      .sort((a, b) => a.order_index - b.order_index);
                    const mExpanded = expandedMateri.has(mt.id);
                    const isActive = currentLessonId === mt.id;
                    const isDone = completedLessonIds.has(mt.id);
                    const canOpen = hasLessonContent(mt);

                    return (
                      <div key={mt.id}>
                        <div
                          className={cn(
                            "flex items-center justify-between gap-2 px-3 py-2 transition-all",
                            isActive ? "bg-primary/15 border-l-2 border-primary font-medium" : "hover:bg-accent/40"
                          )}
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            {/* Checkmark Button */}
                            {onToggleComplete ? (
                              <button
                                type="button"
                                title={isDone ? 'Tandai belum selesai' : 'Tandai selesai'}
                                onClick={(e) => onToggleComplete(e, mt.id, !isDone)}
                                className="shrink-0 p-0.5 text-muted-foreground hover:text-foreground transition-colors focus:outline-none"
                              >
                                {isDone ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                ) : (
                                  <Circle className="w-4 h-4 text-muted-foreground/60 hover:text-primary" />
                                )}
                              </button>
                            ) : (
                              isDone ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> : <Circle className="w-4 h-4 text-muted-foreground/40 shrink-0" />
                            )}

                            {/* Submateri Toggle */}
                            {subs.length > 0 ? (
                              <button type="button" onClick={() => toggleMateri(mt.id)} className="shrink-0 text-muted-foreground hover:text-foreground">
                                {mExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                              </button>
                            ) : null}

                            {/* Click to open lesson */}
                            <button
                              type="button"
                              onClick={() => canOpen ? onPick(mt.id) : toggleMateri(mt.id)}
                              className="flex items-center gap-2 flex-1 min-w-0 text-left"
                            >
                              <span className="text-[11px] text-muted-foreground w-4 text-center shrink-0">{mti + 1}.</span>
                              {mt.content_type === 'video' ? (
                                <Video className={cn("w-3.5 h-3.5 shrink-0", isActive ? "text-primary" : "text-muted-foreground")} />
                              ) : mt.content_type === 'prompt' ? (
                                <Terminal className={cn("w-3.5 h-3.5 shrink-0", isActive ? "text-amber-500" : "text-amber-500/80")} />
                              ) : (
                                <FileText className={cn("w-3.5 h-3.5 shrink-0", isActive ? "text-primary" : "text-muted-foreground")} />
                              )}
                              <span className={cn(
                                "text-xs truncate",
                                isActive ? "font-bold text-primary" : isDone ? "text-muted-foreground line-through opacity-80" : "text-foreground"
                              )}>
                                {mt.title}
                              </span>
                              {subs.length > 0 && (
                                <span className="text-[9px] px-1 py-0.2 rounded bg-muted/80 text-muted-foreground font-mono shrink-0 border border-border/40">
                                  {subs.length} sub
                                </span>
                              )}
                            </button>
                          </div>

                          {mt.duration_minutes ? (
                            <span className="text-[10px] text-muted-foreground shrink-0 flex items-center gap-0.5">
                              <Clock className="w-2.5 h-2.5" /> {mt.duration_minutes}m
                            </span>
                          ) : null}
                        </div>

                        {/* Submateri items */}
                        {mExpanded && subs.length > 0 && (
                          <div className="bg-muted/20 pl-7 pr-2 py-1 space-y-0.5 border-t border-border/40">
                            {subs.map((s, si) => {
                              const sActive = currentLessonId === s.id;
                              const sDone = completedLessonIds.has(s.id);
                              return (
                                <div
                                  key={s.id}
                                  className={cn(
                                    "flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg transition-all",
                                    sActive ? "bg-primary/15 font-medium" : "hover:bg-accent/40"
                                  )}
                                >
                                  <div className="flex items-center gap-2 min-w-0 flex-1">
                                    {onToggleComplete ? (
                                      <button
                                        type="button"
                                        title={sDone ? 'Tandai belum selesai' : 'Tandai selesai'}
                                        onClick={(e) => onToggleComplete(e, s.id, !sDone)}
                                        className="shrink-0 p-0.5 text-muted-foreground hover:text-foreground"
                                      >
                                        {sDone ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Circle className="w-3.5 h-3.5 text-muted-foreground/50" />}
                                      </button>
                                    ) : (
                                      sDone ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> : <Circle className="w-3.5 h-3.5 text-muted-foreground/40 shrink-0" />
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => onPick(s.id)}
                                      className="flex items-center gap-1.5 flex-1 min-w-0 text-left"
                                    >
                                      <span className="text-[10px] text-muted-foreground shrink-0">{mti + 1}.{si + 1}</span>
                                      {s.content_type === 'video' ? (
                                        <Video className={cn("w-3 h-3 shrink-0", sActive ? "text-primary" : "text-muted-foreground")} />
                                      ) : s.content_type === 'prompt' ? (
                                        <Terminal className={cn("w-3 h-3 shrink-0", sActive ? "text-amber-500" : "text-amber-500/80")} />
                                      ) : (
                                        <FileText className={cn("w-3 h-3 shrink-0", sActive ? "text-primary" : "text-muted-foreground")} />
                                      )}
                                      <span className={cn(
                                        "text-xs truncate",
                                        sActive ? "font-bold text-primary" : sDone ? "text-muted-foreground line-through opacity-80" : "text-foreground"
                                      )}>
                                        {s.title}
                                      </span>
                                      {s.content_type === 'prompt' && (
                                        <span className="text-[8px] font-mono text-amber-500 bg-amber-500/10 px-1 py-0 rounded shrink-0">
                                          prompt
                                        </span>
                                      )}
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

const MemberLmsLesson = () => {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [copied, setCopied] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [cinemaMode, setCinemaMode] = useState(false); // Collapsible left sidebar
  const [activeTab, setActiveTab] = useState<'content' | 'attachments' | 'notes'>('content');
  const [notes, setNotes] = useState<string>('');

  const { data: courses } = useLmsCourses();
  const { data: modules } = useLmsModules(courseId);
  const { data: lessons, isLoading } = useLmsLessons(courseId);
  const { data: progressList } = useCourseProgress(courseId);

  const toggleCompleteMutation = useToggleLessonComplete();
  const recordAccessMutation = useRecordLessonAccess();

  const course = courses?.find(c => c.id === courseId);

  // Set of completed lesson IDs
  const completedLessonIds = useMemo(() => {
    const s = new Set<string>();
    (progressList || []).forEach(p => {
      if (p.is_completed) s.add(p.lesson_id);
    });
    return s;
  }, [progressList]);

  // Hitung overall course progress percentage
  const progressStats = useMemo(() => {
    const total = (lessons || []).filter(l => l.is_active).length;
    const completed = completedLessonIds.size;
    const percent = total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 0;
    return { total, completed, percent };
  }, [lessons, completedLessonIds]);

  const flatOrder = useMemo(
    () => buildFlatOrder(modules || [], lessons || []),
    [modules, lessons]
  );

  // Catat akses materi terakhir
  useEffect(() => {
    if (courseId && lessonId) {
      recordAccessMutation.mutate({ courseId, lessonId });
    }
  }, [courseId, lessonId]);

  // Load saved notes for this lesson
  useEffect(() => {
    if (lessonId) {
      const saved = localStorage.getItem(`lms_notes_${lessonId}`) || '';
      setNotes(saved);
    }
  }, [lessonId]);

  const handleNotesChange = (val: string) => {
    setNotes(val);
    if (lessonId) {
      localStorage.setItem(`lms_notes_${lessonId}`, val);
    }
  };

  const goToLesson = (id: string) => {
    setMobileNavOpen(false);
    navigate(`/member/lms/${courseId}/${id}`);
  };

  const handleToggleComplete = (e: React.MouseEvent, targetLessonId: string, isCompleted: boolean) => {
    e.stopPropagation();
    if (!courseId) return;
    toggleCompleteMutation.mutate({ courseId, lessonId: targetLessonId, isCompleted });
  };

  // ==========================================================
  // VIEW 1: SILABUS / IKHTISAR KURSUS (Saat belum ada lessonId)
  // ==========================================================
  if (!lessonId) {
    // Cari materi pertama yang belum diselesaikan untuk tombol resume
    const firstUnfinished = flatOrder.find(l => !completedLessonIds.has(l.id)) || flatOrder[0];

    return (
      <MemberLayout>
        <div className="space-y-6 max-w-4xl mx-auto pb-16">
          {/* Back button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/member/lms')}
            className="text-muted-foreground hover:text-foreground -ml-2 rounded-xl text-xs gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Kursus Saya
          </Button>

          {/* COURSE HERO BANNER */}
          <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm">

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-xs">
                    {course?.category || 'Akademi'}
                  </Badge>
                  {course?.level && (
                    <Badge variant="secondary" className="text-xs">
                      {course.level}
                    </Badge>
                  )}
                  {progressStats.percent === 100 && (
                    <Badge className="bg-emerald-600 text-white gap-1 text-xs">
                      <Trophy className="w-3 h-3" /> Selesai 100%
                    </Badge>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                  {course?.title || 'Memuat Kursus...'}
                </h1>

                {course?.description && (
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {course.description}
                  </p>
                )}

                {/* Progress bar in Hero */}
                <div className="pt-2 max-w-lg space-y-1.5">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Kemajuan Belajar:</span>
                    <span className="font-bold text-foreground">
                      {progressStats.percent}% ({progressStats.completed}/{progressStats.total} Materi Selesai)
                    </span>
                  </div>
                  <Progress value={progressStats.percent} className="h-2 bg-muted" />
                </div>
              </div>

              {/* Action Button: Lanjut / Mulai */}
              {firstUnfinished && (
                <div className="shrink-0 flex">
                  <Button
                    size="lg"
                    onClick={() => goToLesson(firstUnfinished.id)}
                    className="w-full sm:w-auto font-semibold gap-2 shadow-sm rounded-2xl"
                  >
                    <PlayCircle className="w-5 h-5" />
                    <span>{progressStats.completed > 0 ? 'Lanjutkan Belajar' : 'Mulai Kursus'}</span>
                    <ArrowRight className="w-4 h-4 ml-0.5" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* SILABUS & KURIKULUM LENGKAP */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
                  <Layers className="w-5 h-5 text-primary" /> Silabus & Kurikulum Lengkap
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Klik pada materi mana pun untuk langsung mulai belajar.
                </p>
              </div>
              <span className="text-xs text-muted-foreground font-medium">
                {modules?.length || 0} Modul • {flatOrder.length} Materi
              </span>
            </div>

            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full rounded-2xl" />)}
              </div>
            ) : (
              <CourseNavTree
                modules={modules || []}
                lessons={lessons || []}
                courseId={courseId!}
                completedLessonIds={completedLessonIds}
                onPick={goToLesson}
                onToggleComplete={handleToggleComplete}
              />
            )}
          </div>
        </div>
      </MemberLayout>
    );
  }

  // ==========================================================
  // VIEW 2: CLASSROOM / RUANG BELAJAR MATERI (lessonId active)
  // ==========================================================
  const currentIndex = flatOrder.findIndex(l => l.id === lessonId);
  const lesson = currentIndex >= 0 ? flatOrder[currentIndex] : (lessons || []).find(l => l.id === lessonId);
  const prevLesson = currentIndex > 0 ? flatOrder[currentIndex - 1] : null;
  const nextLesson = currentIndex >= 0 && currentIndex < flatOrder.length - 1 ? flatOrder[currentIndex + 1] : null;

  const isCurrentLessonDone = lesson ? completedLessonIds.has(lesson.id) : false;

  const [copiedSubId, setCopiedSubId] = useState<string | null>(null);

  const parentLesson = useMemo(() => {
    if (!lesson?.parent_lesson_id) return null;
    return (lessons || []).find(l => l.id === lesson.parent_lesson_id) || null;
  }, [lesson, lessons]);

  const subLessons = useMemo(() => {
    if (!lesson) return [];
    return (lessons || [])
      .filter(l => l.parent_lesson_id === lesson.id && l.is_active)
      .sort((a, b) => a.order_index - b.order_index);
  }, [lesson, lessons]);

  const handleCopyPromptText = async (text: string, id: string = 'current') => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopiedSubId(id);
    toast({ title: 'Prompt berhasil disalin ke clipboard! 📋' });
    setTimeout(() => setCopiedSubId(null), 2000);
  };

  const handleDownloadSinglePrompt = (title: string, promptText: string, description?: string) => {
    downloadPromptAsTxt(title, promptText, description);
    toast({ title: `File ${title}.txt berhasil diunduh! 📥` });
  };

  const handleDownloadAllPrompts = () => {
    if (!lesson || subLessons.length === 0) return;
    const items = subLessons.map((sub) => {
      const isSubPrompt = sub.content_type === 'prompt';
      const parsed = isSubPrompt ? parsePromptLessonContent(sub.content) : null;
      const body = isSubPrompt ? (parsed?.prompt || '') : stripHtml(sub.content || '');
      return {
        title: sub.title,
        prompt: body,
        description: isSubPrompt ? parsed?.description : undefined,
      };
    });
    downloadAllPromptsPack(lesson.title, items);
    toast({ title: `Paket ${items.length} materi berhasil diunduh! 📦` });
  };

  const handleCopy = async () => {
    if (!lesson?.content) return;
    await navigator.clipboard.writeText(stripHtml(lesson.content));
    setCopied(true);
    toast({ title: 'Konten berhasil disalin!' });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleMarkAndNext = () => {
    if (!lesson || !courseId) return;

    // Tandai selesai jika belum selesai
    if (!isCurrentLessonDone) {
      toggleCompleteMutation.mutate({ courseId, lessonId: lesson.id, isCompleted: true });
    }

    // Jika ada materi selanjutnya, lompat ke materi berikutnya
    if (nextLesson) {
      goToLesson(nextLesson.id);
    } else {
      toast({
        title: 'Selamat! Anda telah menuntaskan seluruh materi kursus ini! 🎓🎉',
      });
    }
  };

  if (isLoading) {
    return (
      <MemberLayout>
        <div className="space-y-4 max-w-5xl mx-auto">
          <Skeleton className="h-8 w-48 rounded-lg" />
          <Skeleton className="aspect-video w-full rounded-2xl" />
        </div>
      </MemberLayout>
    );
  }

  if (!lesson) {
    return (
      <MemberLayout>
        <div className="text-center py-16 space-y-4">
          <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto" />
          <h2 className="text-lg font-bold text-foreground">Materi Tidak Ditemukan</h2>
          <p className="text-sm text-muted-foreground">Materi ini mungkin telah dihapus atau URL tidak valid.</p>
          <Button onClick={() => navigate(`/member/lms/${courseId}`)}>
            Kembali ke Daftar Silabus
          </Button>
        </div>
      </MemberLayout>
    );
  }

  const hasContent = lesson.content && lesson.content.trim() !== '' && lesson.content !== '<p></p>';
  const isHtml = lesson.content?.includes('<');
  const attachments = lesson.attachments || [];

  return (
    <MemberLayout>
      <div className={cn(
        "transition-all duration-300 pb-20",
        cinemaMode ? "max-w-6xl mx-auto" : "lg:grid lg:grid-cols-[300px_1fr] lg:gap-7"
      )}>
        {/* DESKTOP SIDEBAR (Bisa di-collapse via Cinema Mode) */}
        {!cinemaMode && (
          <aside className="hidden lg:block shrink-0">
            <div className="sticky top-4 space-y-3 bg-card border border-border rounded-2xl p-3 max-h-[calc(100vh-2rem)] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-border pb-2.5 px-1">
                <button
                  type="button"
                  onClick={() => navigate(`/member/lms/${courseId}`)}
                  className="flex items-center gap-2 hover:text-primary transition-colors text-left min-w-0"
                >
                  <BookOpen className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-xs font-bold text-foreground truncate">{course?.title || 'Kursus'}</span>
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-foreground shrink-0"
                  onClick={() => setCinemaMode(true)}
                  title="Sembunyikan Sidebar (Mode Fokus)"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </Button>
              </div>

              {/* Progress mini in sidebar */}
              <div className="px-1 py-1 space-y-1">
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>Progress</span>
                  <span className="font-semibold text-primary">{progressStats.percent}%</span>
                </div>
                <Progress value={progressStats.percent} className="h-1.5 bg-muted" />
              </div>

              {/* Tree navigation */}
              <CourseNavTree
                modules={modules || []}
                lessons={lessons || []}
                courseId={courseId!}
                currentLessonId={lessonId}
                completedLessonIds={completedLessonIds}
                onPick={goToLesson}
                onToggleComplete={handleToggleComplete}
              />
            </div>
          </aside>
        )}

        {/* MAIN CLASSROOM CONTENT */}
        <div className="space-y-5 min-w-0">
          {/* Top Bar: Navigation Breadcrumb & Actions */}
          <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
            <div className="flex items-center gap-2 min-w-0">
              {/* Mobile Drawer Trigger */}
              <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="lg:hidden rounded-xl text-xs gap-1.5 h-8">
                    <Menu className="w-3.5 h-3.5" /> Silabus
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[85vw] sm:w-[360px] overflow-y-auto p-4">
                  <SheetHeader className="text-left pb-3 border-b border-border">
                    <SheetTitle className="text-sm font-bold truncate">{course?.title || 'Kursus'}</SheetTitle>
                    <div className="pt-1 space-y-1">
                      <div className="flex justify-between text-[11px] text-muted-foreground">
                        <span>Progress Belajar</span>
                        <span className="font-semibold text-primary">{progressStats.percent}%</span>
                      </div>
                      <Progress value={progressStats.percent} className="h-1.5 bg-muted" />
                    </div>
                  </SheetHeader>
                  <div className="mt-4">
                    <CourseNavTree
                      modules={modules || []}
                      lessons={lessons || []}
                      courseId={courseId!}
                      currentLessonId={lessonId}
                      completedLessonIds={completedLessonIds}
                      onPick={goToLesson}
                      onToggleComplete={handleToggleComplete}
                    />
                  </div>
                </SheetContent>
              </Sheet>

              {/* Cinema Mode Toggle (Desktop only) */}
              {cinemaMode && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCinemaMode(false)}
                  className="hidden lg:flex items-center gap-1.5 text-xs rounded-xl h-8 text-muted-foreground hover:text-foreground"
                  title="Tampilkan Sidebar Silabus"
                >
                  <PanelLeftOpen className="w-3.5 h-3.5 text-primary" />
                  <span>Buka Silabus</span>
                </Button>
              )}

              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(`/member/lms/${courseId}`)}
                className="text-xs text-muted-foreground hover:text-foreground rounded-xl h-8 gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Silabus</span>
              </Button>

              {parentLesson ? (
                <>
                  <span className="text-muted-foreground/50 hidden sm:inline">•</span>
                  <button
                    type="button"
                    onClick={() => goToLesson(parentLesson.id)}
                    className="text-xs text-muted-foreground hover:text-foreground font-medium truncate max-w-[120px] sm:max-w-[180px] hover:underline"
                    title={parentLesson.title}
                  >
                    {parentLesson.title}
                  </button>
                  <ChevronRight className="w-3 h-3 text-muted-foreground/60 shrink-0" />
                  <span className="text-xs text-foreground font-semibold truncate max-w-[140px] sm:max-w-xs">
                    {lesson.title}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-muted-foreground/50 hidden sm:inline">•</span>
                  <span className="text-xs text-muted-foreground font-medium truncate max-w-[200px] sm:max-w-xs">
                    {lesson.title}
                  </span>
                </>
              )}
            </div>

            {/* Completed badge indicator */}
            <div className="shrink-0">
              {isCurrentLessonDone ? (
                <Badge className="bg-emerald-600/90 text-white text-[11px] gap-1 font-medium shadow-2xs">
                  <CheckCircle2 className="w-3 h-3" /> Selesai
                </Badge>
              ) : (
                <Badge variant="outline" className="text-[11px] text-muted-foreground border-border gap-1 font-normal">
                  <Circle className="w-3 h-3 text-muted-foreground" /> Belum Selesai
                </Badge>
              )}
            </div>
          </div>

          {/* Lesson Title Header */}
          <div className="space-y-1.5">
            {parentLesson && (
              <div className="flex items-center gap-2 text-xs">
                <span className="bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded-md font-mono text-[10px] font-semibold">
                  Submateri
                </span>
                <span className="text-muted-foreground">Bagian dari materi:</span>
                <button
                  type="button"
                  onClick={() => goToLesson(parentLesson.id)}
                  className="font-semibold text-foreground hover:text-primary hover:underline transition-colors inline-flex items-center gap-1"
                >
                  {parentLesson.title}
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
                {lesson.title}
              </h1>
              {lesson.content_type === 'prompt' && (
                <Badge variant="outline" className="text-amber-500 border-amber-500/30 bg-amber-500/5 text-xs gap-1 font-mono">
                  <Terminal className="w-3 h-3" /> Prompt Siap Pakai
                </Badge>
              )}
            </div>
            {lesson.duration_minutes ? (
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3 text-primary" /> Estimasi durasi: {lesson.duration_minutes} menit
              </p>
            ) : null}
          </div>

          {/* VIDEO PLAYER (Jika tipe video) */}
          {lesson.content_type === 'video' && lesson.video_url && (
            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-lg border border-border relative">
              <iframe
                src={getYouTubeEmbedUrl(lesson.video_url) || ''}
                title={lesson.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}

          {/* MULTI-TAB WORKSPACE DI BAWAH VIDEO */}
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full pt-1">
            <TabsList className="bg-muted/50 p-1 rounded-xl h-10 border border-border/60">
              <TabsTrigger value="content" className="rounded-lg text-xs gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>Materi & Panduan</span>
              </TabsTrigger>
              <TabsTrigger value="attachments" className="rounded-lg text-xs gap-1.5">
                <Paperclip className="w-3.5 h-3.5" />
                <span>File Lampiran ({attachments.length})</span>
              </TabsTrigger>
              <TabsTrigger value="notes" className="rounded-lg text-xs gap-1.5">
                <StickyNote className="w-3.5 h-3.5" />
                <span>Catatan Saya</span>
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: MATERI TEKS / PANDUAN / PROMPT */}
            <TabsContent value="content" className="mt-3 space-y-6">
              {/* JIKA MATERI INI ADALAH TIPE PROMPT */}
              {lesson.content_type === 'prompt' ? (
                (() => {
                  const parsedCurrentPrompt = parsePromptLessonContent(lesson.content);
                  return (
                    <div className="space-y-4">
                      {/* Panduan Pemakaian Prompt */}
                      {parsedCurrentPrompt.description && (
                        <div className="bg-card border border-border rounded-2xl p-4 sm:p-5 shadow-2xs space-y-1.5">
                          <span className="text-[10px] font-bold tracking-wider uppercase text-primary flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" /> Panduan & Keterangan Penggunaan
                          </span>
                          <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                            {parsedCurrentPrompt.description}
                          </p>
                        </div>
                      )}

                      {/* Code Block Box UI (ChatGPT Style) */}
                      <div className="rounded-2xl border border-border overflow-hidden bg-[#0d1117] dark:bg-black/95 shadow-md">
                        {/* Header bar */}
                        <div className="flex items-center justify-between px-4 py-2.5 bg-[#161b22] dark:bg-zinc-900 border-b border-border/60 text-xs">
                          <div className="flex items-center gap-2 text-muted-foreground font-mono">
                            <Code2 className="w-4 h-4 text-primary" />
                            <span className="font-medium text-foreground">&lt;/&gt; Plain text</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDownloadSinglePrompt(lesson.title, parsedCurrentPrompt.prompt, parsedCurrentPrompt.description)}
                              className="h-7 px-2.5 text-xs text-muted-foreground hover:text-foreground rounded-lg gap-1.5"
                              title="Unduh file teks .txt"
                            >
                              <Download className="w-3.5 h-3.5 text-primary" />
                              <span className="hidden sm:inline">Unduh .TXT</span>
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => handleCopyPromptText(parsedCurrentPrompt.prompt, 'current')}
                              className={cn(
                                "h-7 px-3 text-xs rounded-lg gap-1.5 font-medium transition-all",
                                copiedSubId === 'current'
                                  ? "bg-emerald-600 text-white hover:bg-emerald-600"
                                  : "bg-muted hover:bg-muted/80 text-foreground"
                              )}
                            >
                              {copiedSubId === 'current' ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Tersalin!</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Salin Prompt</span>
                                </>
                              )}
                            </Button>
                          </div>
                        </div>

                        {/* Prompt Body */}
                        <pre className="p-4 sm:p-6 text-xs sm:text-sm font-mono leading-relaxed text-[#e6edf3] whitespace-pre-wrap select-all overflow-x-auto">
                          {parsedCurrentPrompt.prompt || '// Prompt belum diisi'}
                        </pre>
                      </div>
                    </div>
                  );
                })()
              ) : hasContent ? (
                /* JIKA MATERI ADALAH ARTIKEL TEKS / PANDUAN BIASA */
                <div className="relative bg-card border border-border rounded-2xl p-5 sm:p-7 text-foreground shadow-2xs">
                  <div className="flex items-center justify-between border-b border-border/60 pb-3 mb-5 gap-2">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Dokumentasi & Langkah Belajar
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-xl text-xs gap-1.5 h-8 bg-background"
                        onClick={() => handleDownloadSinglePrompt(lesson.title, stripHtml(lesson.content || ''))}
                        title="Unduh ringkasan materi sebagai file .txt"
                      >
                        <Download className="w-3.5 h-3.5 text-primary" />
                        <span className="hidden sm:inline">Unduh .TXT</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-xl text-xs gap-1.5 h-8 bg-background"
                        onClick={handleCopy}
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                            <span className="text-emerald-500 font-medium">Tersalin!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-muted-foreground" />
                            <span>Salin Konten</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  {isHtml ? (
                    <LessonContentRenderer
                      content={lesson.content}
                      className="prose prose-sm sm:prose-base max-w-none dark:prose-invert prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground prose-p:text-foreground/90 prose-strong:text-foreground prose-li:text-foreground/90 prose-a:text-[#5B8DEF] prose-a:underline prose-a:underline-offset-2 hover:prose-a:text-[#8bb4ff] prose-pre:bg-muted prose-pre:border prose-pre:border-border prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:bg-muted/40 prose-blockquote:py-2.5 prose-blockquote:px-4 prose-blockquote:rounded-r-xl prose-blockquote:not-italic prose-blockquote:font-normal prose-blockquote:text-foreground prose-hr:border-border prose-hr:my-6 leading-relaxed"
                    />
                  ) : (
                    <pre className="whitespace-pre-wrap text-xs sm:text-sm font-mono leading-relaxed text-foreground bg-muted/40 p-4 rounded-xl border border-border">
                      {lesson.content}
                    </pre>
                  )}
                </div>
              ) : subLessons.length === 0 ? (
                <div className="text-center py-10 bg-card border border-border rounded-2xl p-6 text-muted-foreground space-y-2">
                  <FileText className="w-8 h-8 mx-auto opacity-40" />
                  <p className="text-sm">Tidak ada catatan teks tambahan pada materi video ini.</p>
                </div>
              ) : null}

              {/* JIKA MEMILIKI SUBMATERI (CONTOH: MODUL 7 MATERI 1 - PROMPT TEMPLATE PACK ATAU SUBMATERI UMUM) */}
              {subLessons.length > 0 && (() => {
                const hasPromptSubs = subLessons.some(s => s.content_type === 'prompt');

                return (
                  <div className="pt-2 space-y-6">
                    {/* Header Submateri Pack */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          {hasPromptSubs ? (
                            <Terminal className="w-5 h-5 text-amber-500" />
                          ) : (
                            <Layers className="w-5 h-5 text-primary" />
                          )}
                          <h3 className="text-base font-bold text-foreground">
                            {hasPromptSubs ? 'Bahan Siap Pakai & Submateri' : 'Daftar Submateri'} ({subLessons.length})
                          </h3>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {hasPromptSubs
                            ? 'Kumpulan template prompt dan submateri praktis di bawah ini siap langsung Anda salin dan unduh untuk pengerjaan proyek.'
                            : 'Pelajari dan selesaikan rangkaian materi atau submateri pendukung di bawah ini.'}
                        </p>
                      </div>

                      <Button
                        variant="default"
                        size="sm"
                        onClick={handleDownloadAllPrompts}
                        className="rounded-xl text-xs gap-1.5 h-9 font-semibold shadow-sm shrink-0 self-start sm:self-center"
                      >
                        <Download className="w-4 h-4" />
                        <span>{hasPromptSubs ? 'Unduh Semua Prompt (.TXT)' : 'Unduh Semua Materi (.TXT)'}</span>
                      </Button>
                    </div>

                    {/* List of Submateri Cards */}
                    <div className="space-y-6">
                      {subLessons.map((sub, sIdx) => {
                        const isSubDone = completedLessonIds.has(sub.id);
                        const isSubPrompt = sub.content_type === 'prompt';
                        const isSubVideo = sub.content_type === 'video';
                        const parsed = isSubPrompt ? parsePromptLessonContent(sub.content) : null;
                        const promptBody = isSubPrompt ? (parsed?.prompt || '') : '';
                        const descText = isSubPrompt ? (parsed?.description || '') : '';
                        const hasSubContent = !!(sub.content && sub.content.trim() !== '' && sub.content !== '<p></p>');
                        const isSubHtml = hasSubContent && sub.content!.includes('<');

                        return (
                          <div
                            key={sub.id}
                            className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-4 shadow-xs transition-all hover:border-border/80"
                          >
                            {/* Submateri Title & Description Header */}
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                              <div className="space-y-1.5 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="text-base font-bold text-foreground flex items-center gap-2">
                                    <span>{sIdx + 1}.</span>
                                    <span>{sub.title}</span>
                                  </h4>
                                  {isSubPrompt ? (
                                    <Badge variant="outline" className="text-[10px] text-amber-500 border-amber-500/30 bg-amber-500/5 font-mono py-0 gap-1">
                                      <Terminal className="w-3 h-3" /> prompt
                                    </Badge>
                                  ) : isSubVideo ? (
                                    <Badge variant="outline" className="text-[10px] text-red-500 border-red-500/30 bg-red-500/5 font-mono py-0 gap-1">
                                      <Video className="w-3 h-3" /> video
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline" className="text-[10px] text-primary border-primary/30 bg-primary/5 font-mono py-0 gap-1">
                                      <FileText className="w-3 h-3" /> materi
                                    </Badge>
                                  )}
                                  {sub.duration_minutes ? (
                                    <span className="text-[10px] text-muted-foreground flex items-center gap-0.5 ml-1">
                                      <Clock className="w-2.5 h-2.5" /> {sub.duration_minutes}m
                                    </span>
                                  ) : null}
                                  {isSubDone && (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" title="Materi ini sudah selesai" />
                                  )}
                                </div>
                                {descText ? (
                                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                                    {descText}
                                  </p>
                                ) : null}
                              </div>

                              {/* Tombol ke Halaman Submateri */}
                              <div className="flex items-center gap-2 shrink-0">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => goToLesson(sub.id)}
                                  className="rounded-xl text-xs gap-1 h-8 hover:border-primary/50"
                                >
                                  <span>Buka Submateri</span>
                                  <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                                </Button>
                              </div>
                            </div>

                            {/* TIPE 1: PROMPT SIAP PAKAI */}
                            {isSubPrompt && (
                              <div className="space-y-3">
                                <div className="rounded-xl border border-border overflow-hidden bg-[#0d1117] dark:bg-black/95 shadow-inner">
                                  {/* Header: </> Plain text + Copy & Download */}
                                  <div className="flex items-center justify-between px-3.5 py-2 bg-[#161b22] dark:bg-zinc-900 border-b border-border/60 text-xs">
                                    <div className="flex items-center gap-2 text-muted-foreground font-mono">
                                      <Code2 className="w-3.5 h-3.5 text-amber-400" />
                                      <span className="font-medium text-foreground">&lt;/&gt; Plain text</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleDownloadSinglePrompt(sub.title, promptBody, descText)}
                                        className="h-7 px-2.5 text-xs text-muted-foreground hover:text-foreground rounded-lg gap-1.5"
                                        title="Unduh format .TXT"
                                      >
                                        <Download className="w-3.5 h-3.5 text-primary" />
                                        <span className="hidden sm:inline">Unduh .TXT</span>
                                      </Button>
                                      <Button
                                        type="button"
                                        size="sm"
                                        onClick={() => handleCopyPromptText(promptBody, sub.id)}
                                        className={cn(
                                          "h-7 px-3 text-xs rounded-lg gap-1.5 font-medium transition-all",
                                          copiedSubId === sub.id
                                            ? "bg-emerald-600 text-white hover:bg-emerald-600"
                                            : "bg-muted hover:bg-muted/80 text-foreground"
                                        )}
                                      >
                                        {copiedSubId === sub.id ? (
                                          <>
                                            <Check className="w-3.5 h-3.5" />
                                            <span>Tersalin!</span>
                                          </>
                                        ) : (
                                          <>
                                            <Copy className="w-3.5 h-3.5" />
                                            <span>Salin Prompt</span>
                                          </>
                                        )}
                                      </Button>
                                    </div>
                                  </div>

                                  {/* Monospace Code / Prompt Content */}
                                  <pre className="p-4 sm:p-5 text-xs sm:text-sm font-mono leading-relaxed text-[#e6edf3] whitespace-pre-wrap select-all overflow-x-auto max-h-[380px]">
                                    {promptBody || '// Prompt belum diisi'}
                                  </pre>
                                </div>
                              </div>
                            )}

                            {/* TIPE 2: VIDEO */}
                            {isSubVideo && (
                              <div className="space-y-3">
                                {sub.video_url && (
                                  <div className="aspect-video w-full rounded-xl overflow-hidden bg-black shadow-md border border-border">
                                    <iframe
                                      src={getYouTubeEmbedUrl(sub.video_url) || ''}
                                      title={sub.title}
                                      className="w-full h-full"
                                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                      allowFullScreen
                                    />
                                  </div>
                                )}
                                {hasSubContent && (
                                  <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
                                    {isSubHtml ? (
                                      <LessonContentRenderer
                                        content={sub.content}
                                        className="prose prose-sm max-w-none dark:prose-invert prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground prose-p:text-foreground/90 prose-strong:text-foreground prose-li:text-foreground/90 prose-a:text-[#5B8DEF] prose-a:underline prose-a:underline-offset-2 hover:prose-a:text-[#8bb4ff] prose-pre:bg-muted prose-pre:border prose-pre:border-border prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:bg-muted/40 prose-blockquote:py-2 prose-blockquote:px-4 prose-blockquote:rounded-r-xl prose-blockquote:not-italic prose-hr:border-border leading-relaxed"
                                      />
                                    ) : (
                                      <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                                        {sub.content}
                                      </p>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}

                            {/* TIPE 3: TEKS / ARTIKEL (RICH TEXT) */}
                            {!isSubPrompt && !isSubVideo && hasSubContent && (
                              <div className="rounded-xl border border-border bg-card/60 overflow-hidden shadow-2xs">
                                {/* Header bar untuk artikel */}
                                <div className="flex items-center justify-between px-3.5 py-2 bg-muted/30 border-b border-border/60 text-xs">
                                  <div className="flex items-center gap-1.5 text-muted-foreground font-medium">
                                    <FileText className="w-3.5 h-3.5 text-primary" />
                                    <span className="text-foreground font-semibold">Isi Materi</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleDownloadSinglePrompt(sub.title, stripHtml(sub.content || ''))}
                                      className="h-7 px-2.5 text-xs text-muted-foreground hover:text-foreground rounded-lg gap-1.5"
                                      title="Unduh format .TXT"
                                    >
                                      <Download className="w-3.5 h-3.5 text-primary" />
                                      <span className="hidden sm:inline">Unduh .TXT</span>
                                    </Button>
                                    <Button
                                      type="button"
                                      size="sm"
                                      onClick={async () => {
                                        await navigator.clipboard.writeText(stripHtml(sub.content || ''));
                                        setCopiedSubId(sub.id);
                                        toast({ title: 'Konten berhasil disalin!' });
                                        setTimeout(() => setCopiedSubId(null), 2000);
                                      }}
                                      className={cn(
                                        "h-7 px-3 text-xs rounded-lg gap-1.5 font-medium transition-all",
                                        copiedSubId === sub.id
                                          ? "bg-emerald-600 text-white hover:bg-emerald-600"
                                          : "bg-muted hover:bg-muted/80 text-foreground"
                                      )}
                                    >
                                      {copiedSubId === sub.id ? (
                                        <>
                                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                                          <span>Tersalin!</span>
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="w-3.5 h-3.5" />
                                          <span>Salin Konten</span>
                                        </>
                                      )}
                                    </Button>
                                  </div>
                                </div>

                                {/* Formatted HTML Article Content */}
                                <div className="p-4 sm:p-6 overflow-x-auto">
                                  {isSubHtml ? (
                                    <LessonContentRenderer
                                      content={sub.content}
                                      className="prose prose-sm sm:prose-base max-w-none dark:prose-invert prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground prose-p:text-foreground/90 prose-strong:text-foreground prose-li:text-foreground/90 prose-a:text-[#5B8DEF] prose-a:underline prose-a:underline-offset-2 hover:prose-a:text-[#8bb4ff] prose-pre:bg-muted prose-pre:border prose-pre:border-border prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:bg-muted/40 prose-blockquote:py-2.5 prose-blockquote:px-4 prose-blockquote:rounded-r-xl prose-blockquote:not-italic prose-blockquote:font-normal prose-blockquote:text-foreground prose-hr:border-border prose-hr:my-6 leading-relaxed"
                                    />
                                  ) : (
                                    <pre className="whitespace-pre-wrap text-xs sm:text-sm font-sans leading-relaxed text-foreground">
                                      {sub.content}
                                    </pre>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </TabsContent>

            {/* TAB 2: LAMPIRAN & DOWNLOAD */}
            <TabsContent value="attachments" className="mt-3">
              <div className="bg-card border border-border rounded-2xl p-5 sm:p-6 space-y-3">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-foreground">File Lampiran & Bahan Belajar</h3>
                  <p className="text-xs text-muted-foreground">Unduh file resource, template, atau source code pendukung materi ini.</p>
                </div>

                {attachments.length > 0 ? (
                  <div className="grid gap-2.5 sm:grid-cols-2 pt-2">
                    {attachments.map((att, idx) => (
                      <a
                        key={idx}
                        href={att.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 p-3 rounded-xl border border-border bg-muted/20 hover:bg-muted/60 transition-colors group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                            <Download className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                              {att.name}
                            </p>
                            {att.size && <span className="text-[10px] text-muted-foreground">{att.size}</span>}
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" className="h-7 text-xs shrink-0">
                          Unduh
                        </Button>
                      </a>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground space-y-1.5 border border-dashed border-border rounded-xl">
                    <Paperclip className="w-6 h-6 mx-auto opacity-40" />
                    <p className="text-xs">Belum ada file lampiran untuk materi ini.</p>
                  </div>
                )}
              </div>
            </TabsContent>

            {/* TAB 3: CATATAN PRIBADI SISWA */}
            <TabsContent value="notes" className="mt-3">
              <div className="bg-card border border-border rounded-2xl p-5 sm:p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                      <StickyNote className="w-4 h-4 text-amber-500" /> Catatan Pribadi Anda
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Tulis rangkuman atau poin penting. Catatan ini tersimpan otomatis di perangkat Anda.
                    </p>
                  </div>
                  {notes && (
                    <Badge variant="outline" className="text-[10px] text-emerald-500 border-emerald-500/30">
                      Tersimpan otomatis
                    </Badge>
                  )}
                </div>

                <Textarea
                  placeholder="Ketik catatan atau ringkasan materi di sini..."
                  value={notes}
                  onChange={(e) => handleNotesChange(e.target.value)}
                  className="min-h-[140px] text-xs sm:text-sm bg-background border-border rounded-xl resize-y"
                />
              </div>
            </TabsContent>
          </Tabs>

          {/* BOTTOM FLOATING / STICKY ACTION BAR */}
          <div className="sticky bottom-4 z-20 bg-card border border-border p-3 sm:p-4 rounded-2xl shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Tombol Sebelumnya */}
            <div className="w-full sm:w-auto">
              {prevLesson ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => goToLesson(prevLesson.id)}
                  className="w-full sm:w-auto rounded-xl text-xs gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="truncate max-w-[140px] sm:max-w-[180px]">{prevLesson.title}</span>
                </Button>
              ) : (
                <div />
              )}
            </div>

            {/* Tombol Utama: Tandai Selesai & Lanjut */}
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              {/* Toggle Selesai */}
              <Button
                variant={isCurrentLessonDone ? 'outline' : 'default'}
                size="sm"
                onClick={(e) => handleToggleComplete(e, lesson.id, !isCurrentLessonDone)}
                className={cn(
                  "rounded-xl text-xs gap-1.5 transition-all",
                  isCurrentLessonDone && "text-emerald-500 border-emerald-500/40 hover:bg-emerald-500/10"
                )}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isCurrentLessonDone ? 'Selesai (Ubah)' : 'Tandai Selesai'}</span>
              </Button>

              {/* Lanjut ke Materi Berikutnya */}
              {nextLesson ? (
                <Button
                  size="sm"
                  onClick={handleMarkAndNext}
                  className="rounded-xl text-xs font-semibold gap-1.5 shadow-sm"
                >
                  <span>Materi Lanjut</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="default"
                  onClick={handleMarkAndNext}
                  className="rounded-xl text-xs font-semibold gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                >
                  <Trophy className="w-4 h-4" />
                  <span>Selesaikan Kursus</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </MemberLayout>
  );
};

export default MemberLmsLesson;
