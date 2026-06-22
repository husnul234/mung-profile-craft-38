import React, { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MemberLayout } from '@/components/member/MemberLayout';
import { useLmsCourses, useLmsLessons, useLmsModules, type LmsLesson, type LmsModule } from '@/hooks/useLms';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, Copy, Check, Video, FileText, ChevronDown, ChevronRight, FolderOpen } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtube.com') && u.searchParams.get('v')) {
      return `https://www.youtube.com/embed/${u.searchParams.get('v')}`;
    }
    if (u.hostname === 'youtu.be') {
      return `https://www.youtube.com/embed${u.pathname}`;
    }
    if (url.includes('/embed/')) return url;
  } catch {}
  return url;
}

function stripHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent || '';
}

// Flatten lessons in display order: per module, materi then its submateri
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

const MemberLmsLesson = () => {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [expandedMateri, setExpandedMateri] = useState<Set<string>>(new Set());

  const { data: courses } = useLmsCourses();
  const { data: modules } = useLmsModules(courseId);
  const { data: lessons, isLoading } = useLmsLessons(courseId);

  const course = courses?.find(c => c.id === courseId);

  const flatOrder = useMemo(
    () => buildFlatOrder(modules || [], lessons || []),
    [modules, lessons]
  );

  const hasLessonContent = (l: LmsLesson) =>
    (l.content && l.content.trim() !== '' && l.content !== '<p></p>') ||
    (l.content_type === 'video' && !!l.video_url);

  const toggleMateri = (id: string) => setExpandedMateri(p => {
    const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n;
  });

  // ===== List view =====
  if (!lessonId) {
    const activeModules = (modules || []).filter(m => m.is_active).sort((a, b) => a.order_index - b.order_index);

    return (
      <MemberLayout>
        <div className="space-y-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/member/lms')}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Kembali
          </Button>
          <h1 className="text-2xl font-bold">{course?.title || 'Kursus'}</h1>
          {course?.description && <p className="text-muted-foreground">{course.description}</p>}

          {isLoading ? (
            <div className="space-y-2">{[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : activeModules.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">Belum ada modul di kursus ini.</p>
          ) : (
            <div className="space-y-4">
              {activeModules.map((m, mi) => {
                const materi = (lessons || [])
                  .filter(l => l.module_id === m.id && !l.parent_lesson_id && l.is_active)
                  .sort((a, b) => a.order_index - b.order_index);
                return (
                  <div key={m.id} className="border rounded-lg overflow-hidden">
                    <div className="bg-muted/40 px-4 py-3 flex items-center gap-2">
                      <FolderOpen className="w-4 h-4 text-primary" />
                      <span className="font-semibold">Modul {mi + 1}: {m.title}</span>
                    </div>
                    {materi.length === 0 ? (
                      <p className="px-4 py-3 text-sm text-muted-foreground">Belum ada materi.</p>
                    ) : (
                      <div className="divide-y">
                        {materi.map((mt, mti) => {
                          const subs = (lessons || [])
                            .filter(l => l.parent_lesson_id === mt.id && l.is_active)
                            .sort((a, b) => a.order_index - b.order_index);
                          const expanded = expandedMateri.has(mt.id);
                          const canOpen = hasLessonContent(mt);
                          return (
                            <div key={mt.id}>
                              <div
                                className="flex items-center gap-3 p-3 cursor-pointer hover:bg-accent/40 transition-colors"
                                onClick={() => {
                                  if (subs.length > 0) toggleMateri(mt.id);
                                  else if (canOpen) navigate(`/member/lms/${courseId}/${mt.id}`);
                                }}
                              >
                                {subs.length > 0
                                  ? (expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />)
                                  : <span className="w-4" />}
                                <span className="text-sm font-medium text-muted-foreground w-6 text-center">{mti + 1}</span>
                                {mt.content_type === 'video' ? <Video className="w-4 h-4 text-primary" /> : <FileText className="w-4 h-4 text-primary" />}
                                <span className="text-sm font-medium flex-1">{mt.title}</span>
                                {canOpen && subs.length > 0 && (
                                  <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); navigate(`/member/lms/${courseId}/${mt.id}`); }}>
                                    Buka
                                  </Button>
                                )}
                              </div>
                              {expanded && subs.length > 0 && (
                                <div className="bg-muted/20 pl-10 pr-3 py-2 space-y-1">
                                  {subs.map((s, si) => (
                                    <div
                                      key={s.id}
                                      className="flex items-center gap-3 p-2 rounded cursor-pointer hover:bg-accent/40 transition-colors"
                                      onClick={() => navigate(`/member/lms/${courseId}/${s.id}`)}
                                    >
                                      <span className="text-xs text-muted-foreground w-6 text-center">{mti + 1}.{si + 1}</span>
                                      {s.content_type === 'video' ? <Video className="w-3 h-3 text-primary" /> : <FileText className="w-3 h-3 text-primary" />}
                                      <span className="text-sm">{s.title}</span>
                                    </div>
                                  ))}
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
    const plainText = stripHtml(lesson.content);
    await navigator.clipboard.writeText(plainText);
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
      <div className="space-y-4 max-w-3xl mx-auto">
        <Button variant="ghost" size="sm" onClick={() => navigate(`/member/lms/${courseId}`)}>
          <ArrowLeft className="w-4 h-4 mr-1" /> {course?.title || 'Daftar Pelajaran'}
        </Button>

        <h1 className="text-xl font-bold">{lesson.title}</h1>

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
            <div className="bg-muted/50 border rounded-lg p-4 pt-10">
              {isHtml ? (
                <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: lesson.content! }} />
              ) : (
                <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed">{lesson.content}</pre>
              )}
            </div>
          </div>
        )}

        {!hasContent && lesson.content_type !== 'video' && (
          <p className="text-muted-foreground">Konten belum tersedia.</p>
        )}

        <div className="flex justify-between pt-4 border-t">
          {prevLesson ? (
            <Button variant="outline" size="sm" onClick={() => navigate(`/member/lms/${courseId}/${prevLesson.id}`)}>
              <ArrowLeft className="w-4 h-4 mr-1" /> {prevLesson.title}
            </Button>
          ) : <div />}
          {nextLesson ? (
            <Button variant="outline" size="sm" onClick={() => navigate(`/member/lms/${courseId}/${nextLesson.id}`)}>
              {nextLesson.title} <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          ) : <div />}
        </div>
      </div>
    </MemberLayout>
  );
};

export default MemberLmsLesson;
