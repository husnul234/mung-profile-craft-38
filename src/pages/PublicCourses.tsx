import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PublicLayout } from '@/components/public/PublicLayout';
import { useLmsCourses, useAllLmsLessons, type LmsCourse } from '@/hooks/useLms';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  GraduationCap, Search, PlayCircle, Clock, Star, Sparkles,
  ArrowRight, CheckCircle2, ShieldCheck, Zap, BookOpen, Layers
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function PublicCourses() {
  const navigate = useNavigate();
  const { data: courses, isLoading: loadingCourses } = useLmsCourses();
  const { data: allLessons, isLoading: loadingLessons } = useAllLmsLessons();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const isLoading = loadingCourses || loadingLessons;

  // Active public courses
  const activeCourses = useMemo(() => {
    return (courses || []).filter(c => c.is_active);
  }, [courses]);

  // Distinct categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    activeCourses.forEach(c => {
      if (c.category && c.category.trim()) set.add(c.category.trim());
    });
    return Array.from(set);
  }, [activeCourses]);

  // Lessons stats per course
  const courseLessonsMap = useMemo(() => {
    const map: Record<string, { total: number; freeCount: number }> = {};
    (allLessons || []).forEach(l => {
      if (!map[l.course_id]) map[l.course_id] = { total: 0, freeCount: 0 };
      map[l.course_id].total += 1;
      // Note: is_free_preview might be boolean
      if ((l as any).is_free_preview) {
        map[l.course_id].freeCount += 1;
      }
    });
    return map;
  }, [allLessons]);

  // Filtered courses
  const filteredCourses = useMemo(() => {
    return activeCourses.filter(c => {
      const matchCat = selectedCategory === 'all' || c.category === selectedCategory;
      const q = search.toLowerCase().trim();
      const matchSearch = !q ||
        c.title.toLowerCase().includes(q) ||
        (c.description && c.description.toLowerCase().includes(q)) ||
        (c.level && c.level.toLowerCase().includes(q));
      return matchCat && matchSearch;
    });
  }, [activeCourses, selectedCategory, search]);

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(num);
  };

  return (
    <PublicLayout>
      {/* Header / Hero Section */}
      <section className="border-b border-border/60 bg-gradient-to-b from-card/80 via-card/40 to-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          {/* Breadcrumb / Top label */}
          <div className="flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider mb-3">
            <GraduationCap className="w-4 h-4" />
            <span>Katalog Kelas Online &amp; Bootcamp</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-3">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground">
                Upgrade Skill Tech &amp; AI Praktis bersama <span className="bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent">Pak Husnul</span>
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                Pelajari materi terstruktur seputar Claude Code, No-Code App, AI Prompting, dan Vibe Coding dengan studi kasus nyata langsung jadi karya.
              </p>
            </div>

            {/* Quick Trust Badges */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5 bg-muted/60 px-3 py-1.5 rounded-full border border-border/50">
                <PlayCircle className="w-3.5 h-3.5 text-primary" /> Ada Free Preview
              </span>
              <span className="flex items-center gap-1.5 bg-muted/60 px-3 py-1.5 rounded-full border border-border/50">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Akses Selamanya
              </span>
              <span className="flex items-center gap-1.5 bg-muted/60 px-3 py-1.5 rounded-full border border-border/50">
                <Zap className="w-3.5 h-3.5 text-amber-500" /> Komunitas &amp; Konsultasi
              </span>
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="mt-8 flex flex-col sm:flex-row items-center gap-3">
            <div className="relative w-full sm:flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Cari materi kelas (misal: Claude Code, Figma, Prompting, Web)..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-10 h-11 bg-card/80 border-border/80 text-sm rounded-xl focus-visible:ring-primary"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              <button
                onClick={() => setSelectedCategory('all')}
                className={cn(
                  'px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all border',
                  selectedCategory === 'all'
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-card text-muted-foreground border-border hover:bg-muted/60 hover:text-foreground'
                )}
              >
                Semua Kelas ({activeCourses.length})
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    'px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all border',
                    selectedCategory === cat
                      ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                      : 'bg-card text-muted-foreground border-border hover:bg-muted/60 hover:text-foreground'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Course Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="border border-border/60 rounded-2xl p-4 bg-card/40 space-y-3">
                <Skeleton className="w-full aspect-video rounded-xl" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-8 w-full mt-4" />
              </div>
            ))}
          </div>
        ) : filteredCourses.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCourses.map(course => {
              const stats = courseLessonsMap[course.id] || { total: 0, freeCount: 0 };
              const hasDiscount = (course.original_price ?? 0) > (course.price ?? 0);
              const isFree = !course.price || course.price === 0;

              return (
                <div
                  key={course.id}
                  onClick={() => navigate(`/kelas/${course.slug || course.id}`)}
                  className="group relative flex flex-col rounded-2xl border border-border/70 bg-card hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 overflow-hidden cursor-pointer"
                >
                  {/* Thumbnail / Cover */}
                  <div className="relative aspect-video w-full overflow-hidden bg-muted/40">
                    {course.image_url ? (
                      <img
                        src={course.image_url}
                        alt={course.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary/20 via-blue-600/10 to-purple-600/20 flex flex-col items-center justify-center p-4 text-center">
                        <GraduationCap className="w-10 h-10 text-primary/70 mb-2" />
                        <span className="text-xs font-semibold text-foreground/80 line-clamp-1">{course.title}</span>
                      </div>
                    )}

                    {/* Category Tag on Top Left */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      {course.category && (
                        <span className="bg-background/90 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border border-border/60 text-foreground shadow-sm">
                          {course.category}
                        </span>
                      )}
                      {course.badge_tag && (
                        <span className="bg-amber-500 text-amber-950 font-extrabold text-[10px] px-2 py-0.5 rounded shadow-sm uppercase tracking-wide">
                          {course.badge_tag}
                        </span>
                      )}
                    </div>

                    {/* Free preview badge indicator */}
                    {stats.freeCount > 0 && (
                      <div className="absolute bottom-2.5 right-2.5 bg-emerald-500/90 text-white font-medium text-[10px] px-2 py-0.5 rounded-full backdrop-blur-sm flex items-center gap-1 shadow-sm">
                        <PlayCircle className="w-3 h-3" />
                        <span>Demo Gratis</span>
                      </div>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="flex-1 p-5 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      {/* Course Title */}
                      <h3 className="font-bold text-base sm:text-lg text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                        {course.title}
                      </h3>

                      {/* Short Description */}
                      {course.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                          {course.description}
                        </p>
                      )}
                    </div>

                    {/* Meta info: Level & Duration */}
                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 border-t border-border/50">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-primary/70" />
                        <span>{course.level || 'Semua Level'}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{course.estimated_duration || (stats.total > 0 ? `${stats.total} Materi` : 'Video Kelas')}</span>
                      </div>
                    </div>

                    {/* Rating & Pricing row (BWA Style) */}
                    <div className="pt-2 flex items-center justify-between">
                      <div>
                        {hasDiscount ? (
                          <div className="space-y-0.5">
                            <span className="text-[11px] text-muted-foreground/80 line-through">
                              {formatRupiah(course.original_price!)}
                            </span>
                            <div className="text-base font-extrabold text-foreground">
                              {formatRupiah(course.price!)}
                            </div>
                          </div>
                        ) : isFree ? (
                          <div className="text-base font-extrabold text-emerald-500 flex items-center gap-1">
                            <Sparkles className="w-4 h-4" /> GRATIS
                          </div>
                        ) : (
                          <div className="text-base font-extrabold text-foreground">
                            {formatRupiah(course.price!)}
                          </div>
                        )}
                      </div>

                      {/* Rating Stars Mock */}
                      <div className="flex items-center gap-1 text-amber-400 text-xs font-semibold">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span className="text-foreground">5.0</span>
                      </div>
                    </div>

                    {/* Action Button */}
                    <Button
                      variant="outline"
                      className="w-full justify-between rounded-xl group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-all text-xs font-semibold h-10 mt-1"
                    >
                      <span>Lihat Silabus &amp; Demo</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-20 border border-dashed border-border rounded-3xl p-8 bg-card/30 max-w-lg mx-auto space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-muted/60 flex items-center justify-center mx-auto text-muted-foreground">
              <GraduationCap className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-foreground">Tidak Ada Kelas Ditemukan</h3>
              <p className="text-xs text-muted-foreground">
                Tidak ada kelas yang cocok dengan kata kunci "{search}". Coba cari kata kunci lain atau pilih kategori Semua.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setSearch(''); setSelectedCategory('all'); }}
            >
              Reset Filter
            </Button>
          </div>
        )}
      </main>

      {/* CTA Footer Section: Member Area prompt */}
      <section className="border-t border-border/60 bg-card/40 py-12">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-4">
          <Badge variant="outline" className="px-3 py-1 text-xs border-primary/30 text-primary">
            Akses Lengkap Member Area
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
            Sudah Terdaftar Sebagai Peserta Kelas?
          </h2>
          <p className="text-sm text-muted-foreground max-w-xl mx-auto">
            Masuk ke Member Area untuk melanjutkan belajar, mencatat kemajuan belajar per modul, dan mendownload resource kelas.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Button
              onClick={() => navigate('/member/login')}
              className="rounded-xl px-6 font-semibold"
            >
              Masuk ke Member Area
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/member/register')}
              className="rounded-xl px-6"
            >
              Daftar Akun Baru
            </Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
