import React, { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MemberLayout } from '@/components/member/MemberLayout';
import { useLmsCourses, useLmsLessons } from '@/hooks/useLms';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, Copy, Check, Video, FileText } from 'lucide-react';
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

const MemberLmsLesson = () => {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const { data: courses } = useLmsCourses();
  const { data: lessons, isLoading } = useLmsLessons(courseId);

  const course = courses?.find(c => c.id === courseId);
  const activeLessons = useMemo(() => lessons?.filter(l => l.is_active) || [], [lessons]);

  if (!lessonId) {
    return (
      <MemberLayout>
        <div className="space-y-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/lms')}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Kembali
          </Button>
          <h1 className="text-2xl font-bold">{course?.title || 'Kursus'}</h1>
          {course?.description && <p className="text-muted-foreground">{course.description}</p>}

          {isLoading ? (
            <div className="space-y-2">{[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : activeLessons.length > 0 ? (
            <div className="space-y-2">
              {activeLessons.map((l, i) => (
                <div
                  key={l.id}
                  className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-accent/40 transition-colors"
                  onClick={() => navigate(`/lms/${courseId}/${l.id}`)}
                >
                  <span className="text-sm font-medium text-muted-foreground w-6 text-center">{i + 1}</span>
                  {l.content_type === 'video' ? <Video className="w-4 h-4 text-primary" /> : <FileText className="w-4 h-4 text-primary" />}
                  <span className="text-sm font-medium">{l.title}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center py-8 text-muted-foreground">Belum ada pelajaran di kursus ini.</p>
          )}
        </div>
      </MemberLayout>
    );
  }

  const currentIndex = activeLessons.findIndex(l => l.id === lessonId);
  const lesson = activeLessons[currentIndex];
  const prevLesson = currentIndex > 0 ? activeLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < activeLessons.length - 1 ? activeLessons[currentIndex + 1] : null;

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
          <Button variant="link" onClick={() => navigate(`/lms/${courseId}`)}>Kembali ke daftar pelajaran</Button>
        </div>
      </MemberLayout>
    );
  }

  const hasContent = lesson.content && lesson.content.trim() !== '' && lesson.content !== '<p></p>';
  const isHtml = lesson.content?.includes('<');

  return (
    <MemberLayout>
      <div className="space-y-4 max-w-3xl mx-auto">
        <Button variant="ghost" size="sm" onClick={() => navigate(`/lms/${courseId}`)}>
          <ArrowLeft className="w-4 h-4 mr-1" /> {course?.title || 'Daftar Pelajaran'}
        </Button>

        <h1 className="text-xl font-bold">{lesson.title}</h1>

        {/* Video player */}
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

        {/* Text content — shown for both text and video types */}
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

        {/* Fallback when no video and no content */}
        {!hasContent && lesson.content_type !== 'video' && (
          <p className="text-muted-foreground">Konten belum tersedia.</p>
        )}

        <div className="flex justify-between pt-4 border-t">
          {prevLesson ? (
            <Button variant="outline" size="sm" onClick={() => navigate(`/lms/${courseId}/${prevLesson.id}`)}>
              <ArrowLeft className="w-4 h-4 mr-1" /> {prevLesson.title}
            </Button>
          ) : <div />}
          {nextLesson ? (
            <Button variant="outline" size="sm" onClick={() => navigate(`/lms/${courseId}/${nextLesson.id}`)}>
              {nextLesson.title} <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          ) : <div />}
        </div>
      </div>
    </MemberLayout>
  );
};

export default MemberLmsLesson;
