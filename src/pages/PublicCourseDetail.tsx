import React, { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { PublicLayout } from '@/components/public/PublicLayout';
import { MemberLayout } from '@/components/member/MemberLayout';
import {
  usePublicLmsCourse,
  useLmsModules,
  useLmsLessons,
  useMyEnrollments,
  useCourseEnrollmentCount,
  DEFAULT_COURSE_KEY_POINTS,
  DEFAULT_COURSE_TARGET_AUDIENCE,
  DEFAULT_COURSE_TOOLS,
  DEFAULT_COURSE_PREREQUISITES,
  type LmsLesson,
  type LmsModule
} from '@/hooks/useLms';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import {
  GraduationCap, PlayCircle, Lock, CheckCircle2, Clock, Star,
  ShieldCheck, Sparkles, ArrowLeft, ArrowRight, ExternalLink,
  Users, BookOpen, Layers, Award, MessageCircle, FileText, Video,
  Check, ChevronRight, Share2, HelpCircle, Wrench, Terminal
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useCourseCountdown } from '@/hooks/useCourseCountdown';
import { CourseCountdown } from '@/components/lms/CourseCountdown';
import { cn } from '@/lib/utils';
import { sanitizeHtml } from '@/lib/sanitizeHtml';
import { LessonContentRenderer } from '@/components/video-gallery/LessonContentRenderer';

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtube.com') && u.searchParams.get('v')) {
      return `https://www.youtube.com/embed/${u.searchParams.get('v')}?autoplay=1`;
    }
    if (u.hostname === 'youtu.be') {
      return `https://www.youtube.com/embed${u.pathname}?autoplay=1`;
    }
    if (url.includes('/embed/')) return `${url}?autoplay=1`;
  } catch {}
  return url;
}

/**
 * Detail/pratinjau kursus. variant 'public' = halaman jualan /kelas/:slug,
 * variant 'member' = pratinjau etalase terkunci di dalam member area
 * (/member/lms/preview/:courseId): silabus + demo gratis bisa diintip,
 * materi non-demo tetap terkunci sampai bergabung.
 */
export default function PublicCourseDetail({ variant = 'public' }: { variant?: 'public' | 'member' } = {}) {
  const isMemberPreview = variant === 'member';
  const Layout = isMemberPreview ? MemberLayout : PublicLayout;
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const { data: course, isLoading: loadingCourse } = usePublicLmsCourse(courseId);
  const resolvedCourseId = course?.id;

  const { data: modules, isLoading: loadingModules } = useLmsModules(resolvedCourseId);
  const { data: lessons, isLoading: loadingLessons } = useLmsLessons(resolvedCourseId);
  const { data: enrolledCourseIds } = useMyEnrollments();
  const { data: enrolledCount } = useCourseEnrollmentCount(resolvedCourseId);
  const { data: countdownConfig } = useCourseCountdown(course?.id);

  const [activeTab, setActiveTab] = useState<'about' | 'lessons' | 'tools'>('about');
  const [previewLesson, setPreviewLesson] = useState<LmsLesson | null>(null);
  const [lockedDialogOpen, setLockedDialogOpen] = useState(false);
  const [selectedLockedLesson, setSelectedLockedLesson] = useState<LmsLesson | null>(null);
  const [isPlayingTrailer, setIsPlayingTrailer] = useState(false);

  // Auto-sync / canonicalize URL to custom slug if course has a slug and visited via UUID or different casing
  React.useEffect(() => {
    if (!isMemberPreview && course?.slug && courseId && courseId.toLowerCase() !== course.slug.toLowerCase()) {
      navigate(`/kelas/${course.slug}`, { replace: true });
    }
  }, [course?.slug, courseId, navigate, isMemberPreview]);

  const isEnrolled = useMemo(() => {
    if (!resolvedCourseId || !enrolledCourseIds) return false;
    return enrolledCourseIds.includes(resolvedCourseId);
  }, [resolvedCourseId, enrolledCourseIds]);

  const activeModules = useMemo(() => {
    return (modules || []).filter(m => m.is_active).sort((a, b) => a.order_index - b.order_index);
  }, [modules]);

  const activeLessons = useMemo(() => {
    return (lessons || []).filter(l => l.is_active).sort((a, b) => a.order_index - b.order_index);
  }, [lessons]);

  // Total stats
  const totalLessons = activeLessons.length;
  const freeLessons = useMemo(() => {
    return activeLessons.filter(l => !!l.is_free_preview);
  }, [activeLessons]);

  const totalMinutes = useMemo(() => {
    return activeLessons.reduce((acc, curr) => acc + (curr.duration_minutes || 5), 0);
  }, [activeLessons]);

  const durationFormatted = useMemo(() => {
    if (course?.estimated_duration) return course.estimated_duration;
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    if (hours > 0) return `${hours} Jam ${mins > 0 ? `${mins} Menit` : ''}`;
    return `${mins} Menit`;
  }, [course, totalMinutes]);

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(num);
  };

  const handleJoinCourse = () => {
    if (course?.id) {
      navigate(`/checkout?type=course&id=${course.id}`);
      return;
    }
    if (course?.sale_url) {
      window.open(course.sale_url, '_blank');
    } else {
      // Default to member registration / login
      navigate('/member/register');
    }
  };

  const handleLessonClick = (lesson: LmsLesson) => {
    if (isEnrolled) {
      navigate(`/member/lms/${course?.id}/${lesson.id}`);
      return;
    }

    if (lesson.is_free_preview) {
      setPreviewLesson(lesson);
    } else {
      setSelectedLockedLesson(lesson);
      setLockedDialogOpen(true);
    }
  };

  const handleShare = () => {
    const shareUrl = course?.slug
      ? `${window.location.origin}/kelas/${course.slug}`
      : window.location.href;

    if (navigator.share) {
      navigator.share({
        title: course?.title,
        text: `Pelajari kelas "${course?.title}" di pakhusnul.id`,
        url: shareUrl,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareUrl);
      toast({ title: 'Tautan Disalin!', description: 'Link kelas berhasil disalin ke clipboard.' });
    }
  };

  if (loadingCourse || loadingModules || loadingLessons) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-12 space-y-8">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-12 w-3/4" />
          <div className="grid lg:grid-cols-[1.3fr_0.7fr] gap-8">
            <Skeleton className="h-[420px] rounded-2xl" />
            <Skeleton className="h-[420px] rounded-2xl" />
          </div>
        </div>
      </Layout>
    );
  }

  if (!course) {
    return (
      <Layout>
        <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto text-muted-foreground">
            <GraduationCap className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold">Kelas Tidak Ditemukan</h1>
          <p className="text-sm text-muted-foreground">
            Kelas yang Anda cari tidak tersedia atau sedang dinonaktifkan sementara.
          </p>
          <Link to={isMemberPreview ? '/member/lms' : '/kelas'}>
            <Button className="mt-2 rounded-xl">{isMemberPreview ? 'Kembali ke Kursus Saya' : 'Kembali ke Katalog Kelas'}</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const hasDiscount = (course.original_price ?? 0) > (course.price ?? 0);
  const isFree = !course.price || course.price === 0;

  const keyPoints = (course.key_points && course.key_points.length > 0)
    ? course.key_points
    : DEFAULT_COURSE_KEY_POINTS;

  const targetAudience = (course.target_audience && course.target_audience.length > 0)
    ? course.target_audience
    : DEFAULT_COURSE_TARGET_AUDIENCE;

  return (
    <Layout>
      {/* Top Breadcrumb & Nav Bar */}
      <div className="border-b border-border/60 bg-card/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Link to={isMemberPreview ? '/member/lms' : '/kelas'} className="hover:text-foreground flex items-center gap-1 transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" /> {isMemberPreview ? 'Kursus Saya' : 'Semua Kelas'}
            </Link>
            <span>/</span>
            <span className="text-foreground font-medium truncate max-w-[200px] sm:max-w-md">
              {course.title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleShare} className="h-8 gap-1.5 text-xs">
              <Share2 className="w-3.5 h-3.5" /> Bagikan
            </Button>
          </div>
        </div>
      </div>

      {/* Hero Header Section */}
      <section className="bg-gradient-to-b from-card/60 via-card/20 to-background border-b border-border/60 pb-12 pt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Header Title Area */}
          <div className="text-center max-w-4xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary px-3 py-1 rounded-full text-xs font-semibold">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Kelas Online {course.category ? `• ${course.category}` : ''}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
              {course.title}
            </h1>

            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground pt-1">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-primary" /> Rilis: {new Date(course.created_at).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-current" /> Rating 5.0 (Review Terpercaya)
              </span>
            </div>

            {/* Quick Badges Row (BWA Style) */}
            <div className="pt-3 flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-xs">
              <div className="flex items-center gap-1.5 bg-card/80 border border-border/80 px-3 py-1.5 rounded-xl">
                <Users className="w-3.5 h-3.5 text-primary" />
                <span><b>{enrolledCount || 1}</b> Siswa Terdaftar</span>
              </div>
              <div className="flex items-center gap-1.5 bg-card/80 border border-border/80 px-3 py-1.5 rounded-xl">
                <Layers className="w-3.5 h-3.5 text-primary" />
                <span>Level: <b>{course.level || 'Semua Tingkat'}</b></span>
              </div>
              <div className="flex items-center gap-1.5 bg-card/80 border border-border/80 px-3 py-1.5 rounded-xl">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Sertifikat Selesai</span>
              </div>
              <div className="flex items-center gap-1.5 bg-card/80 border border-border/80 px-3 py-1.5 rounded-xl">
                <MessageCircle className="w-3.5 h-3.5 text-blue-500" />
                <span>Grup Konsultasi</span>
              </div>
            </div>
          </div>

          {/* Hero Split Layout (BWA 2-Column Hero) */}
          <div className="mt-8 grid lg:grid-cols-[1.3fr_0.7fr] gap-8 items-start">
            {/* Left: Video Trailer / Interactive Cover */}
            <div className="relative rounded-2xl overflow-hidden border border-border/70 bg-black/90 shadow-2xl aspect-video group">
              {isPlayingTrailer && (course.trailer_video_url || freeLessons[0]?.video_url) ? (
                <iframe
                  src={getYouTubeEmbedUrl(course.trailer_video_url || freeLessons[0]?.video_url || '') || ''}
                  title="Course Trailer"
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="relative w-full h-full flex items-center justify-center">
                  {course.image_url ? (
                    <img
                      src={course.image_url}
                      alt={course.title}
                      className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-slate-900 to-indigo-950 flex items-center justify-center" />
                  )}

                  {/* Dark overlay */}
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />

                  {/* Big Play Button */}
                  <button
                    onClick={() => {
                      if (course.trailer_video_url || freeLessons[0]?.video_url) {
                        setIsPlayingTrailer(true);
                      } else if (freeLessons.length > 0) {
                        setPreviewLesson(freeLessons[0]);
                      } else {
                        toast({ title: 'Video Trailer', description: 'Silakan cek silabus di bawah untuk melihat preview materi.' });
                      }
                    }}
                    className="relative z-10 flex flex-col items-center gap-3 p-4 rounded-full group-hover:scale-110 transition-transform"
                  >
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/30">
                      <PlayCircle className="w-8 h-8 sm:w-10 sm:h-10 ml-0.5" />
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-white drop-shadow-md bg-black/60 px-3 py-1 rounded-full backdrop-blur-md">
                      Tonton Demo &amp; Trailer Kelas
                    </span>
                  </button>

                  {/* Top free preview indicator tag */}
                  {freeLessons.length > 0 && (
                    <div className="absolute top-4 left-4 z-10 bg-emerald-500 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-lg flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> Ada {freeLessons.length} Materi Demo Gratis
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right: Sticky Enrollment Card (BWA Style) */}
            <div className="sticky top-20 rounded-2xl border border-border/80 bg-card p-6 shadow-xl space-y-6">
              {/* Header card: lessons count & duration */}
              <div className="flex items-center justify-between border-b border-border/60 pb-4">
                <div>
                  <h3 className="font-bold text-base text-foreground">
                    {totalLessons} Materi Pelajaran
                  </h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" /> Durasi total: {durationFormatted}
                  </p>
                </div>
                <Badge variant="outline" className="border-primary/40 text-primary text-xs">
                  Akses Selamanya
                </Badge>
              </div>

              {/* Promo Countdown Timer if active */}
              {countdownConfig?.is_active && countdownConfig.end_date && (
                <CourseCountdown
                  endDate={countdownConfig.end_date}
                  title={countdownConfig.title}
                  badgeText={countdownConfig.badge_text}
                />
              )}

              {/* Pricing Box */}
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground font-medium">Investasi Belajar:</span>
                {hasDiscount ? (
                  <div className="flex flex-col gap-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl sm:text-3xl font-extrabold text-foreground">
                        {formatRupiah(course.price!)}
                      </span>
                      <span className="text-sm text-muted-foreground/80 line-through">
                        {formatRupiah(course.original_price!)}
                      </span>
                    </div>
                    {course.original_price && course.original_price > (course.price || 0) && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md w-fit">
                        Hemat {Math.round(((course.original_price - (course.price || 0)) / course.original_price) * 100)}%
                      </span>
                    )}
                  </div>
                ) : isFree ? (
                  <div className="text-2xl sm:text-3xl font-extrabold text-emerald-500 flex items-center gap-2">
                    <Sparkles className="w-6 h-6" /> GRATIS
                  </div>
                ) : (
                  <div className="text-2xl sm:text-3xl font-extrabold text-foreground">
                    {formatRupiah(course.price!)}
                  </div>
                )}
              </div>

              {/* Action Button CTA */}
              <div className="space-y-2.5">
                {isEnrolled ? (
                  <Button
                    onClick={() => navigate(`/member/lms/${course.id}`)}
                    className="w-full h-12 text-sm font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg"
                  >
                    <GraduationCap className="w-4 h-4 mr-2" />
                    Lanjutkan Belajar (Sudah Terdaftar)
                  </Button>
                ) : (
                  <Button
                    onClick={handleJoinCourse}
                    className="w-full h-12 text-sm font-bold rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20"
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    {isFree ? 'Daftar Kelas Gratis Sekarang' : 'Gabung Kelas Sekarang'}
                  </Button>
                )}

                {freeLessons.length > 0 && !isEnrolled && (
                  <Button
                    variant="outline"
                    onClick={() => setPreviewLesson(freeLessons[0])}
                    className="w-full rounded-xl text-xs font-semibold h-10 border-border/80"
                  >
                    <PlayCircle className="w-3.5 h-3.5 mr-1.5 text-emerald-500" />
                    Coba Tonton {freeLessons.length} Materi Gratis
                  </Button>
                )}
              </div>

              {/* Guarantee list */}
              <div className="space-y-2 pt-2 border-t border-border/60 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>Akses seumur hidup (Lifetime Access)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>Dukungan update materi &amp; file pendukung</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>Sertifikat digital kelulusan resmi</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Navigation Tabs (About / Lessons / Tools) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)} className="space-y-8">
          <TabsList className="bg-card border border-border/70 p-1 rounded-2xl w-full sm:w-auto grid grid-cols-3 max-w-md">
            <TabsTrigger value="about" className="rounded-xl text-xs sm:text-sm font-semibold">
              Tentang Kelas
            </TabsTrigger>
            <TabsTrigger value="lessons" className="rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5">
              <span>Silabus</span>
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                {totalLessons}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="tools" className="rounded-xl text-xs sm:text-sm font-semibold">
              Tools &amp; Syarat
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: ABOUT (Develop Your Skills & Key Points) */}
          <TabsContent value="about" className="space-y-10">
            {/* Overview / Story */}
            <div className="rounded-2xl border border-border/70 bg-card p-6 sm:p-8 space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                Kenapa Harus Mengikuti Kelas Ini?
              </h2>
              <div className="prose prose-sm sm:prose-base dark:prose-invert max-w-none text-foreground/90 prose-headings:text-foreground prose-strong:text-foreground leading-relaxed">
                {course.description ? (
                  <p className="whitespace-pre-line text-sm sm:text-base">{course.description}</p>
                ) : (
                  <p className="text-sm sm:text-base">
                    Di kelas ini Anda akan belajar secara terstruktur dan praktis mengenai implementasi teknologi AI, No-Code, dan pengembangan produk digital yang relevan dengan kebutuhan riil masa kini.
                  </p>
                )}
              </div>
            </div>

            {/* Key Points (BWA Grid Checklist) */}
            <div className="rounded-2xl border border-border/70 bg-card p-6 sm:p-8 space-y-6">
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-foreground">Key Points &amp; Kemampuan yang Didapat</h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Fokus praktis yang akan Anda kuasai setelah menyelesaikan seluruh materi kelas ini.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {keyPoints.map((point, i) => (
                  <div key={i} className="flex items-start gap-3 p-4 rounded-xl bg-muted/40 border border-border/50">
                    <div className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs sm:text-sm text-foreground/90 font-medium leading-snug">
                      {point}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Designed For (Target Audience) */}
            <div className="rounded-2xl border border-border/70 bg-card p-6 sm:p-8 space-y-6">
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-foreground">Kelas Ini Dirancang Untuk</h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Siapa saja yang akan mendapatkan manfaat paling optimal dari materi ini:
                </p>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                {targetAudience.map((aud, i) => (
                  <div key={i} className="p-4 rounded-xl bg-muted/30 border border-border/50 flex flex-col justify-between space-y-2">
                    <div className="flex items-center gap-2 text-primary font-semibold text-xs">
                      <CheckCircle2 className="w-4 h-4" /> Sasaran {i + 1}
                    </div>
                    <p className="text-xs sm:text-sm text-foreground/90 font-medium leading-snug">
                      {aud}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* TAB 2: LESSONS / SILABUS (BWA Accordion & Free Previews) */}
          <TabsContent value="lessons" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card border border-border/70 p-5 rounded-2xl">
              <div>
                <h3 className="font-bold text-lg text-foreground">Kurikulum &amp; Silabus Lengkap</h3>
                <p className="text-xs text-muted-foreground">
                  Materi dengan ikon <span className="text-emerald-500 font-semibold">Play Hijau</span> dapat Anda tonton langsung sebagai preview gratis tanpa harus membeli terlebih dahulu.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold bg-primary/10 text-primary px-3 py-1.5 rounded-xl border border-primary/20">
                  {totalLessons} Total Materi
                </span>
                {freeLessons.length > 0 && (
                  <span className="text-xs font-semibold bg-emerald-500/10 text-emerald-500 px-3 py-1.5 rounded-xl border border-emerald-500/20">
                    {freeLessons.length} Demo Gratis
                  </span>
                )}
              </div>
            </div>

            {/* Accordion Modul & Materi */}
            {activeModules.length > 0 ? (
              <Accordion type="multiple" defaultValue={activeModules.map(m => m.id)} className="space-y-4">
                {activeModules.map((module, mIdx) => {
                  const moduleLessons = activeLessons.filter(l => l.module_id === module.id && !l.parent_lesson_id);

                  return (
                    <AccordionItem
                      key={module.id}
                      value={module.id}
                      className="border border-border/70 rounded-2xl bg-card overflow-hidden px-2 shadow-sm"
                    >
                      <AccordionTrigger className="hover:no-underline py-4 px-4">
                        <div className="flex items-center gap-3 text-left">
                          <div className="w-8 h-8 rounded-xl bg-muted flex items-center justify-center font-bold text-xs text-muted-foreground shrink-0">
                            {mIdx + 1}
                          </div>
                          <div>
                            <h4 className="font-bold text-sm sm:text-base text-foreground">
                              {module.title}
                            </h4>
                            <span className="text-xs text-muted-foreground font-normal">
                              {moduleLessons.length} Materi Belajar
                            </span>
                          </div>
                        </div>
                      </AccordionTrigger>

                      <AccordionContent className="pt-1 pb-4 px-4 space-y-2">
                        {moduleLessons.map((lesson) => {
                          const isFree = !!lesson.is_free_preview;
                          const subs = activeLessons.filter(l => l.parent_lesson_id === lesson.id);

                          return (
                            <div
                              key={lesson.id}
                              onClick={() => handleLessonClick(lesson)}
                              className={cn(
                                'flex items-center justify-between p-3 sm:p-3.5 rounded-xl border transition-all cursor-pointer',
                                isFree
                                  ? 'bg-emerald-500/5 hover:bg-emerald-500/10 border-emerald-500/30'
                                  : 'bg-muted/20 hover:bg-muted/40 border-border/60'
                              )}
                            >
                              <div className="flex items-center gap-3 min-w-0 flex-1 pr-2">
                                <div className={cn(
                                  'w-7 h-7 rounded-lg flex items-center justify-center shrink-0',
                                  isFree ? 'bg-emerald-500 text-white' : 'bg-muted text-muted-foreground'
                                )}>
                                  {isFree ? <PlayCircle className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
                                </div>

                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-medium text-xs sm:text-sm text-foreground truncate">
                                      {lesson.title}
                                    </span>
                                    {isFree && (
                                      <Badge className="bg-emerald-500/20 text-emerald-500 hover:bg-emerald-500/20 text-[10px] px-1.5 py-0">
                                        Preview Gratis
                                      </Badge>
                                    )}
                                    {subs.length > 0 && (
                                      <Badge variant="outline" className="text-[10px] text-amber-500 border-amber-500/30 bg-amber-500/10 font-mono py-0 gap-1">
                                        <Terminal className="w-2.5 h-2.5" />
                                        +{subs.length} template / submateri
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <span className="text-[11px] text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-md">
                                  {lesson.content_type === 'video' ? 'Video' : lesson.content_type === 'prompt' ? 'Prompt' : 'Materi'}
                                </span>
                                {lesson.duration_minutes && (
                                  <span className="text-[11px] text-muted-foreground font-mono">
                                    {lesson.duration_minutes} m
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            ) : (
              /* Fallback if no modules, show flat lessons */
              <div className="space-y-2">
                {activeLessons.map((lesson) => {
                  const isFree = !!lesson.is_free_preview;
                  return (
                    <div
                      key={lesson.id}
                      onClick={() => handleLessonClick(lesson)}
                      className={cn(
                        'flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer',
                        isFree ? 'bg-emerald-500/5 hover:bg-emerald-500/10 border-emerald-500/30' : 'bg-card hover:bg-muted/40 border-border/60'
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          'w-7 h-7 rounded-lg flex items-center justify-center shrink-0',
                          isFree ? 'bg-emerald-500 text-white' : 'bg-muted text-muted-foreground'
                        )}>
                          {isFree ? <PlayCircle className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
                        </div>
                        <span className="font-medium text-xs sm:text-sm">{lesson.title}</span>
                      </div>
                      {isFree ? (
                        <Badge className="bg-emerald-500/20 text-emerald-500 text-[10px]">Preview Gratis</Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground font-mono">{lesson.duration_minutes || 5} m</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* TAB 3: TOOLS & PREREQUISITES */}
          <TabsContent value="tools" className="space-y-6">
            <div className="rounded-2xl border border-border/70 bg-card p-6 sm:p-8 space-y-6">
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-foreground">Tools &amp; Perangkat yang Digunakan</h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Software dan platform yang akan kita gunakan sepanjang proses pembelajaran:
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                {(course?.tools_used && course.tools_used.length > 0 ? course.tools_used : DEFAULT_COURSE_TOOLS).map((tool, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-muted/40 border border-border/60 text-sm font-semibold text-foreground"
                  >
                    <Wrench className="w-4 h-4 text-primary" />
                    <span>{tool}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-border/70 bg-card p-6 sm:p-8 space-y-4">
              <h3 className="text-xl font-bold text-foreground">Prasyarat Mengikuti Kelas</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {(course?.prerequisites && course.prerequisites.length > 0 ? course.prerequisites : DEFAULT_COURSE_PREREQUISITES).map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          </TabsContent>
        </Tabs>
      </section>

      {/* Free Preview Video & Content Dialog */}
      <Dialog open={!!previewLesson} onOpenChange={(o) => { if (!o) setPreviewLesson(null); }}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden border border-border/80 bg-background rounded-2xl">
          <div className="p-4 sm:p-6 border-b border-border/60 flex items-center justify-between">
            <div>
              <Badge className="bg-emerald-500 text-white text-[10px] mb-1">
                Demo Preview Gratis
              </Badge>
              <DialogTitle className="text-base sm:text-xl font-bold">
                {previewLesson?.title}
              </DialogTitle>
            </div>
          </div>

          <div className="space-y-4 max-h-[75vh] overflow-y-auto p-4 sm:p-6">
            {/* If video exists */}
            {previewLesson?.video_url && (
              <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black shadow-lg">
                <iframe
                  src={getYouTubeEmbedUrl(previewLesson.video_url) || ''}
                  title={previewLesson.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}

            {/* Lesson Text / Content */}
            {previewLesson?.content && (
              <LessonContentRenderer
                content={previewLesson.content}
                className="prose prose-sm sm:prose-base dark:prose-invert max-w-none text-foreground/90 pt-2 prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground prose-p:text-foreground/90 prose-strong:text-foreground prose-li:text-foreground/90 prose-table:text-foreground prose-td:border-border prose-th:border-border prose-a:text-[#5B8DEF] prose-a:underline prose-a:underline-offset-2 hover:prose-a:text-[#8bb4ff] leading-relaxed"
              />
            )}

            {/* Teaser CTA Banner below preview */}
            <div className="mt-6 p-5 rounded-2xl bg-gradient-to-r from-primary/10 via-blue-500/10 to-purple-500/10 border border-primary/30 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center sm:text-left">
                <h4 className="font-bold text-sm sm:text-base text-foreground">
                  Ingin Akses ke Semua {totalLessons} Materi Lengkap?
                </h4>
                <p className="text-xs text-muted-foreground">
                  Dapatkan akses ke materi lanjutan, source code, aset digital, dan grup konsultasi.
                </p>
              </div>
              <Button
                onClick={() => {
                  setPreviewLesson(null);
                  handleJoinCourse();
                }}
                className="rounded-xl font-bold px-5 shrink-0"
              >
                Gabung Kelas Sekarang
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Locked Lesson Dialog */}
      <Dialog open={lockedDialogOpen} onOpenChange={setLockedDialogOpen}>
        <DialogContent className="max-w-md rounded-2xl text-center p-6 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <DialogTitle className="text-lg font-bold">Materi Ini Terkunci</DialogTitle>
            <p className="text-xs text-muted-foreground">
              Materi <b>"{selectedLockedLesson?.title}"</b> adalah bagian dari kurikulum lengkap yang hanya dapat diakses setelah bergabung di kelas.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-muted/40 border border-border/60 text-left space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">Investasi Belajar:</span>
              <span className="font-bold text-foreground text-sm">
                {isFree ? 'GRATIS' : formatRupiah(course.price || 0)}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">Total Materi:</span>
              <span className="font-semibold text-foreground">{totalLessons} Pelajaran</span>
            </div>
          </div>

          <DialogFooter className="flex-col sm:flex-col gap-2 sm:gap-2">
            <Button
              onClick={() => {
                setLockedDialogOpen(false);
                handleJoinCourse();
              }}
              className="w-full rounded-xl font-bold h-11"
            >
              Gabung Kelas Sekarang
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLockedDialogOpen(false)}
              className="w-full text-xs text-muted-foreground"
            >
              Nanti Saja
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
