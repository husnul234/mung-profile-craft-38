import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MemberLayout } from '@/components/member/MemberLayout';
import { useLmsCourses } from '@/hooks/useLms';
import { Skeleton } from '@/components/ui/skeleton';
import { GraduationCap, BookOpen } from 'lucide-react';

const MemberLms = () => {
  const { data: courses, isLoading } = useLmsCourses();
  const navigate = useNavigate();

  const activeCourses = courses?.filter(c => c.is_active) || [];

  return (
    <MemberLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <GraduationCap className="w-6 h-6" />
          <h1 className="text-2xl font-bold">Kursus Saya</h1>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 w-full rounded-lg" />)}
          </div>
        ) : activeCourses.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeCourses.map(course => (
              <div
                key={course.id}
                className="border rounded-lg overflow-hidden cursor-pointer hover:shadow-md transition-shadow bg-card"
                onClick={() => navigate(`/member/lms/${course.id}`)}
              >
                {course.image_url ? (
                  <img src={course.image_url} alt={course.title} className="w-full h-36 object-cover" />
                ) : (
                  <div className="w-full h-36 bg-muted flex items-center justify-center">
                    <BookOpen className="w-10 h-10 text-muted-foreground" />
                  </div>
                )}
                <div className="p-4">
                  <h3 className="font-semibold">{course.title}</h3>
                  {course.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{course.description}</p>}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 space-y-2">
            <BookOpen className="w-10 h-10 mx-auto text-muted-foreground" />
            <p className="text-muted-foreground">Belum ada kursus yang dapat Anda akses.</p>
            <p className="text-xs text-muted-foreground">Hubungi admin untuk mendapatkan akses kursus.</p>
          </div>
        )}
      </div>
    </MemberLayout>
  );
};

export default MemberLms;
