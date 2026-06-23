import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MemberLayout } from '@/components/member/MemberLayout';
import { useLmsCourses, useMyEnrollments, type LmsCourse } from '@/hooks/useLms';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { GraduationCap, BookOpen, Lock, CheckCircle2, ExternalLink } from 'lucide-react';

const MemberLms = () => {
  const { data: courses, isLoading } = useLmsCourses();
  const { data: enrolledIds } = useMyEnrollments();
  const navigate = useNavigate();
  const [lockedCourse, setLockedCourse] = useState<LmsCourse | null>(null);

  const activeCourses = (courses || []).filter(c => c.is_active);
  const enrolledSet = new Set(enrolledIds || []);

  const handleClick = (course: LmsCourse) => {
    if (enrolledSet.has(course.id)) {
      navigate(`/member/lms/${course.id}`);
    } else {
      setLockedCourse(course);
    }
  };

  return (
    <MemberLayout>
      <div className="space-y-4 sm:space-y-6">
        <div className="flex items-center gap-2 sm:gap-3">
          <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
          <h1 className="text-xl sm:text-2xl font-bold text-foreground">Kursus Saya</h1>
        </div>

        {isLoading ? (
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-56 w-full rounded-xl" />)}
          </div>
        ) : activeCourses.length > 0 ? (
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {activeCourses.map(course => {
              const unlocked = enrolledSet.has(course.id);
              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => handleClick(course)}
                  className="group text-left border border-border rounded-xl overflow-hidden bg-card hover:border-primary/60 hover:shadow-lg transition-colors transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div className="relative aspect-video bg-muted">
                    {course.image_url ? (
                      <img
                        src={course.image_url}
                        alt={course.title}
                        className={`w-full h-full object-cover ${unlocked ? '' : 'opacity-60 group-hover:opacity-80'}`}
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 via-primary/10 to-background">
                        <BookOpen className="w-12 h-12 text-primary/70" />
                      </div>
                    )}
                    <div className="absolute top-2 left-2">
                      {unlocked ? (
                        <Badge className="bg-primary text-primary-foreground gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Akses
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="gap-1 bg-background/80 text-foreground backdrop-blur-sm">
                          <Lock className="w-3 h-3" /> Terkunci
                        </Badge>
                      )}
                    </div>
                    {!unlocked && (
                      <div className="absolute inset-0 flex items-center justify-center bg-background/40">
                        <div className="rounded-full bg-background/80 p-3 shadow-md">
                          <Lock className="w-6 h-6 text-foreground" />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="p-3 sm:p-4">
                    <h3 className="font-semibold text-foreground line-clamp-2">{course.title}</h3>
                    {course.description && (
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{course.description}</p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 space-y-2">
            <BookOpen className="w-10 h-10 mx-auto text-muted-foreground" />
            <p className="text-muted-foreground">Belum ada kursus tersedia.</p>
          </div>
        )}
      </div>

      <Dialog open={!!lockedCourse} onOpenChange={(o) => !o && setLockedCourse(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
              <Lock className="w-6 h-6 text-primary" />
            </div>
            <DialogTitle className="text-center">Akses Kursus Terkunci</DialogTitle>
            <DialogDescription className="text-center pt-2">
              <span className="font-semibold text-foreground">{lockedCourse?.title}</span>
              <br />
              Kursus ini hanya tersedia untuk member yang sudah memiliki akses. Silakan dapatkan akses terlebih dahulu untuk mulai belajar.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-center gap-2">
            <Button variant="outline" onClick={() => setLockedCourse(null)}>Tutup</Button>
            {lockedCourse?.sale_url ? (
              <Button asChild>
                <a href={lockedCourse.sale_url} target="_blank" rel="noopener noreferrer">
                  Dapatkan Akses Sekarang <ExternalLink className="w-4 h-4 ml-1" />
                </a>
              </Button>
            ) : (
              <Button disabled>Segera Hadir</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MemberLayout>
  );
};

export default MemberLms;
