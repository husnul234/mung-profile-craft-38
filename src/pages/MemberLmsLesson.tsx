import React, { useMemo, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MemberLayout } from '@/components/member/MemberLayout';
import { useLmsCourses, useLmsLessons, useLmsModules, type LmsLesson, type LmsModule } from '@/hooks/useLms';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import {
  ArrowLeft, ArrowRight, Copy, Check, Video, FileText,
  ChevronDown, ChevronRight, FolderOpen, Menu, BookOpen
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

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

// ===== Reusable navigation tree =====
function CourseNavTree({
  modules, lessons, courseId, currentLessonId, onPick,
}: {
  modules: LmsModule[];
  lessons: LmsLesson[];
  courseId: string;
  currentLessonId?: string;
  onPick: (lessonId: string) => void;
}) {
  const activeModules = modules.filter(m => m.is_active).sort((a, b) => a.order_index - b.order_index);

  // Auto-expand the module/materi containing current lesson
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
  // Default: expand all modules if none selected
  if (!currentLessonId) activeModules.forEach(m => initialExpandedModules.add(m.id));

  const [expandedModules, setExpandedModules] = useState<Set<string>>(initialExpandedModules);
  const [expandedMateri, setExpandedMateri] = useState<Set<string>>(initialExpandedMateri);

  useEffect(() => {
    // keep current visible when navigating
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
        const n = new Set(prev); n.add(cur.parent_lesson_id!); return n;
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
    return <p className="text-sm text-muted-foreground p-3">Belum ada modul.</p>;
  }

  return (
    <div className="space-y-2">
      {activeModules.map((m, mi) => {
        const open = expandedModules.has(m.id);
        const materi = lessons
          .filter(l => l.module_id === m.id && !l.parent_lesson_id && l.is_active)
          .sort((a, b) => a.order_index - b.order_index);
        return (
          <div key={m.id} className="border border-border rounded-lg overflow-hidden bg-card">
            <button
              type="button"
              onClick={() => toggleModule(m.id)}
              className="w-full flex items-center gap-2 px-3 py-2 bg-muted/40 hover:bg-muted text-left transition-colors"
            >
              {open ? <ChevronDown className="w-4 h-4 shrink-0" /> : <ChevronRight className="w-4 h-4 shrink-0" />}
              <FolderOpen className="w-4 h-4 text-primary shrink-0" />
              <span className="text-sm font-semibold text-foreground truncate">
                Modul {mi + 1}: {m.title}
              </span>
            </button>
            {open && (
              <div className="divide-y divide-border">
                {materi.length === 0 ? (
                  <p className="px-3 py-2 text-xs text-muted-foreground">Belum ada materi.</p>
                ) : materi.map((mt, mti) => {
                  const subs = lessons
                    .filter(l => l.parent_lesson_id === mt.id && l.is_active)
                    .sort((a, b) => a.order_index - b.order_index);
                  const mExpanded = expandedMateri.has(mt.id);
                  const isActive = currentLessonId === mt.id;
                  const canOpen = hasLessonContent(mt);

                  return (
                    <div key={mt.id}>
                      <div className={cn(
                        "flex items-center gap-2 px-3 py-2 transition-colors",
                        isActive ? "bg-primary/10" : "hover:bg-accent/50"
                      )}>
                        {subs.length > 0 ? (
                          <button type="button" onClick={() => toggleMateri(mt.id)} className="shrink-0">
                            {mExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                          </button>
                        ) : <span className="w-3 shrink-0" />}
                        <button
                          type="button"
                          onClick={() => canOpen ? onPick(mt.id) : toggleMateri(mt.id)}
                          className="flex items-center gap-2 flex-1 min-w-0 text-left"
                        >
                          <span className="text-xs text-muted-foreground w-5 text-center shrink-0">{mti + 1}</span>
                          {mt.content_type === 'video' ? <Video className="w-3.5 h-3.5 text-primary shrink-0" /> : <FileText className="w-3.5 h-3.5 text-primary shrink-0" />}
                          <span className={cn(
                            "text-sm truncate",
                            isActive ? "font-semibold text-primary" : "text-foreground"
                          )}>{mt.title}</span>
                        </button>
                      </div>
                      {mExpanded && subs.length > 0 && (
                        <div className="bg-muted/20 pl-7 pr-2 py-1 space-y-0.5">
                          {subs.map((s, si) => {
                            const sActive = currentLessonId === s.id;
                            return (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() => onPick(s.id)}
                                className={cn(
                                  "w-full flex items-center gap-2 px-2 py-1.5 rounded text-left transition-colors",
                                  sActive ? "bg-primary/10" : "hover:bg-accent/50"
                                )}
                              >
                                <span className="text-[10px] text-muted-foreground w-7 text-center shrink-0">{mti + 1}.{si + 1}</span>
                                {s.content_type === 'video' ? <Video className="w-3 h-3 text-primary shrink-0" /> : <FileText className="w-3 h-3 text-primary shrink-0" />}
                                <span className={cn(
                                  "text-xs truncate",
                                  sActive ? "font-semibold text-primary" : "text-foreground"
                                )}>{s.title}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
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

  const { data: courses } = useLmsCourses();
  const { data: modules } = useLmsModules(courseId);
  const { data: lessons, isLoading } = useLmsLessons(courseId);

  const course = courses?.find(c => c.id === courseId);

  const flatOrder = useMemo(
    () => buildFlatOrder(modules || [], lessons || []),
    [modules, lessons]
  );

  const goToLesson = (id: string) => {
    setMobileNavOpen(false);
    navigate(`/member/lms/${courseId}/${id}`);
  };

  // ===== List view (no lesson selected) =====
  if (!lessonId) {
    return (
      <MemberLayout>
        <div className="space-y-4 max-w-3xl mx-auto">
          <Button variant="ghost" size="sm" onClick={() => navigate('/member/lms')}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Kembali
          </Button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground">{course?.title || 'Kursus'}</h1>
            {course?.description && <p className="text-sm text-muted-foreground mt-1">{course.description}</p>}
          </div>

          {isLoading ? (
            <div className="space-y-2">{[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : (
            <CourseNavTree
              modules={modules || []}
              lessons={lessons || []}
              courseId={courseId!}
              onPick={(id) => navigate(`/member/lms/${courseId}/${id}`)}
            />
          )}
        </div>
      </MemberLayout>
    );
  }

  // ===== Detail view =====
  const currentIndex = flatOrder.findIndex(l => l.id === lessonId);
  const lesson = currentIndex >= 0 ? flatOrder[currentIndex] : (lessons || []).find(l => l.id === lessonId);
  const prevLesson = currentIndex > 0 ? flatOrder[currentIndex - 1] : null;
  const nextLesson = currentIndex >= 0 && currentIndex < flatOrder.length - 1 ? flatOrder[currentIndex + 1] : null;

  const handleCopy = async () => {
    if (!lesson?.content) return;
    await navigator.clipboard.writeText(stripHtml(lesson.content));
    setCopied(true);
    toast({ title: 'Konten berhasil disalin!' });
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return <MemberLayout><Skeleton className="h-64 w-full" /></MemberLayout>;
  }

  if (!lesson) {
    return (
      <MemberLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Pelajaran tidak ditemukan.</p>
          <Button variant="link" onClick={() => navigate(`/member/lms/${courseId}`)}>Kembali ke daftar pelajaran</Button>
        </div>
      </MemberLayout>
    );
  }

  const hasContent = lesson.content && lesson.content.trim() !== '' && lesson.content !== '<p></p>';
  const isHtml = lesson.content?.includes('<');

  return (
    <MemberLayout>
      <div className="lg:grid lg:grid-cols-[280px_1fr] lg:gap-6">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-4 max-h-[calc(100vh-2rem)] overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => navigate(`/member/lms/${courseId}`)}
              className="w-full flex items-center gap-2 mb-3 px-2 py-2 rounded-md hover:bg-accent/50 text-left"
            >
              <BookOpen className="w-4 h-4 text-primary shrink-0" />
              <span className="text-sm font-semibold text-foreground truncate">{course?.title || 'Kursus'}</span>
            </button>
            <CourseNavTree
              modules={modules || []}
              lessons={lessons || []}
              courseId={courseId!}
              currentLessonId={lessonId}
              onPick={goToLesson}
            />
          </div>
        </aside>

        {/* Main content */}
        <div className="space-y-4 min-w-0">
          {/* Top bar: mobile sheet + back */}
          <div className="flex items-center gap-2">
            <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="lg:hidden">
                  <Menu className="w-4 h-4 mr-1" /> Daftar Materi
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[85vw] sm:w-[360px] overflow-y-auto">
                <SheetHeader>
                  <SheetTitle className="text-left">{course?.title || 'Kursus'}</SheetTitle>
                </SheetHeader>
                <div className="mt-4">
                  <CourseNavTree
                    modules={modules || []}
                    lessons={lessons || []}
                    courseId={courseId!}
                    currentLessonId={lessonId}
                    onPick={goToLesson}
                  />
                </div>
              </SheetContent>
            </Sheet>
            <Button variant="ghost" size="sm" onClick={() => navigate(`/member/lms/${courseId}`)} className="lg:hidden">
              <ArrowLeft className="w-4 h-4 mr-1" /> {course?.title || 'Kursus'}
            </Button>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-foreground">{lesson.title}</h1>

          {lesson.content_type === 'video' && lesson.video_url && (
            <div className="aspect-video rounded-lg overflow-hidden bg-black">
              <iframe
                src={getYouTubeEmbedUrl(lesson.video_url) || ''}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}

          {hasContent && (
            <div className="relative">
              <Button variant="outline" size="sm" className="absolute top-2 right-2 z-10" onClick={handleCopy}>
                {copied ? <><Check className="w-3 h-3 mr-1" /> Tersalin</> : <><Copy className="w-3 h-3 mr-1" /> Salin</>}
              </Button>
              <div className="bg-card border border-border rounded-lg p-4 pt-12 text-foreground">
                {isHtml ? (
                  <div
                    className="prose prose-sm sm:prose-base max-w-none dark:prose-invert prose-headings:text-foreground prose-p:text-foreground prose-strong:text-foreground prose-li:text-foreground prose-a:text-primary"
                    dangerouslySetInnerHTML={{ __html: lesson.content! }}
                  />
                ) : (
                  <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed text-foreground">{lesson.content}</pre>
                )}
              </div>
            </div>
          )}

          {!hasContent && lesson.content_type !== 'video' && (
            <p className="text-muted-foreground">Konten belum tersedia.</p>
          )}

          <div className="flex flex-col sm:flex-row justify-between gap-2 pt-4 border-t border-border">
            {prevLesson ? (
              <Button variant="outline" size="sm" onClick={() => goToLesson(prevLesson.id)} className="justify-start">
                <ArrowLeft className="w-4 h-4 mr-1 shrink-0" /> <span className="truncate">{prevLesson.title}</span>
              </Button>
            ) : <div />}
            {nextLesson ? (
              <Button variant="outline" size="sm" onClick={() => goToLesson(nextLesson.id)} className="justify-end">
                <span className="truncate">{nextLesson.title}</span> <ArrowRight className="w-4 h-4 ml-1 shrink-0" />
              </Button>
            ) : <div />}
          </div>
        </div>
      </div>
    </MemberLayout>
  );
};

export default MemberLmsLesson;
