import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const DEFAULT_COURSE_KEY_POINTS = [
  'Panduan langkah demi langkah dari nol hingga project selesai',
  'Materi praktis berorientasi hasil yang bisa langsung dipraktekkan',
  'Studi kasus nyata relevan untuk guru, pendidik & digital creator',
  'Akses seumur hidup ke seluruh modul dan pembaruan materi',
  'Dukungan grup diskusi & konsultasi langsung'
];

export const DEFAULT_COURSE_TARGET_AUDIENCE = [
  'Guru, Dosen, dan Pendidik yang ingin mengadopsi AI & No-Code untuk kegiatan belajar mengajar',
  'Pemula tanpa latar belakang coding yang ingin membuat aplikasi web mandiri',
  'Digital Creator, Freelancer, dan EduTech Enthusiast yang ingin mengotomatiskan workflow'
];

export const DEFAULT_COURSE_TOOLS = [
  'Claude AI',
  'Google Gemini',
  'No-Code Tools',
  'Supabase',
  'GitHub'
];

export const DEFAULT_COURSE_PREREQUISITES = [
  'Koneksi internet yang stabil untuk mengakses video tutorial dan materi web.',
  'Komputer / Laptop (Windows atau Mac) untuk praktek hands-on.',
  'Semangat bereksplorasi dan mencoba hal-hal baru di era AI & No-Code!'
];

export interface LmsCourse {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  sale_url: string | null;
  order_index: number;
  is_active: boolean;
  level?: string | null;
  estimated_duration?: string | null;
  category?: string | null;
  price?: number | null;
  original_price?: number | null;
  trailer_video_url?: string | null;
  key_points?: string[] | null;
  target_audience?: string[] | null;
  tools_used?: string[] | null;
  prerequisites?: string[] | null;
  badge_tag?: string | null;
  slug?: string | null;
  created_at: string;
  updated_at: string;
}


export interface LmsModule {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LmsLessonAttachment {
  name: string;
  url: string;
  size?: string;
  type?: string;
}

export interface LmsLesson {
  id: string;
  course_id: string;
  module_id: string | null;
  parent_lesson_id: string | null;
  title: string;
  content_type: string;
  content: string | null;
  video_url: string | null;
  duration_minutes?: number | null;
  attachments?: LmsLessonAttachment[] | null;
  is_free_preview?: boolean | null;
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LmsProgress {
  id: string;
  user_id: string;
  course_id: string;
  lesson_id: string;
  is_completed: boolean;
  completed_at: string | null;
  last_accessed_at: string | null;
}

export function useLmsCourses() {
  return useQuery({
    queryKey: ['lms-courses'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('lms_courses')
        .select('*')
        .order('order_index');
      if (error) throw error;
      return data as unknown as LmsCourse[];
    },
  });
}

export function slugifyCourse(input: string): string {
  return (input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

export function usePublicLmsCourse(courseIdOrSlug: string | undefined) {
  return useQuery({
    queryKey: ['public-lms-course', courseIdOrSlug],
    enabled: !!courseIdOrSlug,
    queryFn: async () => {
      if (!courseIdOrSlug) return null;
      const cleanParam = courseIdOrSlug.trim();
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cleanParam);
      
      // If it's a UUID, check ID first
      if (isUuid) {
        const { data: byId } = await supabase
          .from('lms_courses')
          .select('*')
          .eq('id', cleanParam)
          .maybeSingle();
        if (byId) return byId as unknown as LmsCourse;
      }
      
      // Otherwise, or as fallback, look up by custom slug (case-insensitive)
      const { data: bySlug, error } = await supabase
        .from('lms_courses')
        .select('*')
        .ilike('slug', cleanParam)
        .maybeSingle();

      if (error) throw error;
      return bySlug as unknown as LmsCourse | null;
    },
  });
}

export function useCourseEnrollmentCount(courseId: string | undefined) {
  return useQuery({
    queryKey: ['course-enrollment-count', courseId],
    enabled: !!courseId,
    queryFn: async () => {
      if (!courseId) return 0;
      const { count, error } = await supabase
        .from('lms_enrollments')
        .select('*', { count: 'exact', head: true })
        .eq('course_id', courseId);
      if (error) return 0;
      return count || 0;
    },
  });
}

export function useMyEnrollments() {
  return useQuery({
    queryKey: ['lms-my-enrollments'],
    queryFn: async () => {
      const { data: userRes } = await supabase.auth.getUser();
      const uid = userRes.user?.id;
      if (!uid) return [];
      const userEmail = (userRes.user?.email || '').toLowerCase().trim();
      
      // Check tier
      const { data: profile } = await supabase
        .from('member_profiles')
        .select('tier')
        .eq('user_id', uid)
        .maybeSingle();

      const isVipOrPremium = profile?.tier === 'vip' || profile?.tier === 'premium';

      if (isVipOrPremium) {
        // Return all active course IDs
        const { data: allCourses } = await supabase.from('lms_courses').select('id').eq('is_active', true);
        return (allCourses || []).map((c: any) => c.id as string);
      }

      // 1. Check explicit enrollments from database
      const { data, error } = await supabase
        .from('lms_enrollments')
        .select('course_id')
        .eq('user_id', uid);
      if (error) throw error;
      const enrolledSet = new Set<string>((data || []).map((r: any) => r.course_id as string));

      // 2. Also check paid orders matching this user (by user_id or buyer_email)
      try {
        const { data: paidOrders } = await (supabase as any)
          .from('orders')
          .select('item_id')
          .eq('status', 'paid')
          .eq('item_type', 'course')
          .or(`user_id.eq.${uid},buyer_email.eq.${userEmail}`);

        if (paidOrders && paidOrders.length > 0) {
          for (const o of paidOrders) {
            if (o.item_id) enrolledSet.add(o.item_id);
          }
        }
      } catch {}

      // 3. Also check local orders fallback
      try {
        const raw = localStorage.getItem('local_orders_data');
        if (raw) {
          const localOrders = JSON.parse(raw);
          (localOrders || []).forEach((o: any) => {
            if (
              o.status === 'paid' &&
              o.item_type === 'course' &&
              o.item_id &&
              (o.user_id === uid || (o.buyer_email && o.buyer_email.toLowerCase().trim() === userEmail))
            ) {
              enrolledSet.add(o.item_id);
            }
          });
        }
      } catch {}

      return Array.from(enrolledSet);
    },
  });
}

export function useLmsModules(courseId: string | undefined) {

  return useQuery({
    queryKey: ['lms-modules', courseId],
    enabled: !!courseId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('lms_modules' as any)
        .select('*')
        .eq('course_id', courseId!)
        .order('order_index');
      if (error) throw error;
      return data as unknown as LmsModule[];
    },
  });
}

export function useLmsLessons(courseId: string | undefined) {
  return useQuery({
    queryKey: ['lms-lessons', courseId],
    enabled: !!courseId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('lms_lessons')
        .select('*')
        .eq('course_id', courseId!)
        .order('order_index');
      if (error) throw error;
      return data as unknown as LmsLesson[];
    },
  });
}

export function useAllLmsLessons() {
  return useQuery({
    queryKey: ['lms-all-lessons'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('lms_lessons')
        .select('id, course_id, is_active, parent_lesson_id, title')
        .eq('is_active', true);
      if (error) throw error;
      return (data || []) as { id: string; course_id: string; is_active: boolean; parent_lesson_id: string | null; title: string }[];
    },
  });
}


export function useLmsCourseMutations() {
  const queryClient = useQueryClient();

  const create = useMutation({
    mutationFn: async (course: Partial<LmsCourse>) => {
      const payload = {
        ...course,
        slug: course.slug ? slugifyCourse(course.slug) : (course.title ? slugifyCourse(course.title) : null)
      };
      const { error } = await supabase.from('lms_courses').insert(payload as any);
      if (error) throw error;
    },
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['lms-courses'] }); 
      queryClient.invalidateQueries({ queryKey: ['public-lms-course'] });
      toast.success('Kursus berhasil ditambahkan'); 
    },
    onError: (e: Error) => { toast.error('Gagal menambahkan kursus: ' + e.message); },
  });

  const update = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<LmsCourse> & { id: string }) => {
      const payload: any = { ...updates };
      if ('slug' in updates) {
        payload.slug = updates.slug ? slugifyCourse(updates.slug) : null;
      }
      const { error } = await supabase.from('lms_courses').update(payload).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['lms-courses'] }); 
      queryClient.invalidateQueries({ queryKey: ['public-lms-course'] });
      toast.success('Pengaturan kursus berhasil disimpan'); 
    },
    onError: (e: Error) => { toast.error('Gagal menyimpan kursus: ' + e.message); },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('lms_courses').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['lms-courses'] }); 
      queryClient.invalidateQueries({ queryKey: ['public-lms-course'] });
      toast.success('Kursus berhasil dihapus'); 
    },
    onError: (e: Error) => { toast.error('Gagal menghapus kursus: ' + e.message); },
  });

  return { create, update, remove };
}

export function useLmsModuleMutations() {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['lms-modules'] });

  const create = useMutation({
    mutationFn: async (m: Partial<LmsModule>) => {
      const { error } = await supabase.from('lms_modules' as any).insert(m as any);
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast.success('Modul berhasil ditambahkan'); },
    onError: (e: Error) => toast.error('Gagal menambahkan modul: ' + e.message),
  });

  const update = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<LmsModule> & { id: string }) => {
      const { error } = await supabase.from('lms_modules' as any).update(updates as any).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast.success('Modul berhasil diperbarui'); },
    onError: (e: Error) => toast.error('Gagal mengupdate modul: ' + e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('lms_modules' as any).delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); queryClient.invalidateQueries({ queryKey: ['lms-lessons'] }); toast.success('Modul berhasil dihapus'); },
    onError: (e: Error) => toast.error('Gagal menghapus modul: ' + e.message),
  });

  return { create, update, remove };
}

export function useLmsLessonMutations() {
  const queryClient = useQueryClient();

  const create = useMutation({
    mutationFn: async (lesson: Partial<LmsLesson>) => {
      const { data, error } = await supabase.from('lms_lessons').insert(lesson as any).select().single();
      if (error) throw error;
      return data as unknown as LmsLesson;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['lms-lessons'] });
      queryClient.invalidateQueries({ queryKey: ['lms-all-lessons'] });
      toast.success(data?.parent_lesson_id ? 'Submateri berhasil ditambahkan' : 'Materi berhasil ditambahkan');
    },
    onError: (e: Error) => { toast.error('Gagal menambahkan materi: ' + e.message); },
  });

  const update = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<LmsLesson> & { id: string }) => {
      const { data, error } = await supabase.from('lms_lessons').update(updates as any).eq('id', id).select().single();
      if (error) throw error;
      return data as unknown as LmsLesson;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['lms-lessons'] });
      queryClient.invalidateQueries({ queryKey: ['lms-all-lessons'] });
      toast.success(data?.parent_lesson_id ? 'Submateri berhasil diperbarui' : 'Materi berhasil diperbarui');
    },
    onError: (e: Error) => { toast.error('Gagal mengupdate materi: ' + e.message); },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('lms_lessons').delete().eq('id', id);
      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lms-lessons'] });
      queryClient.invalidateQueries({ queryKey: ['lms-all-lessons'] });
      toast.success('Materi berhasil dihapus');
    },
    onError: (e: Error) => { toast.error('Gagal menghapus materi: ' + e.message); },
  });

  return { create, update, remove };
}

export function useBatchUpdateModulesStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ courseId, isActive }: { courseId: string; isActive: boolean }) => {
      const { error } = await supabase
        .from('lms_modules' as any)
        .update({ is_active: isActive })
        .eq('course_id', courseId);
      if (error) throw error;
      return { courseId, isActive };
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['lms-modules', variables.courseId] });
      queryClient.invalidateQueries({ queryKey: ['lms-courses'] });
    },
  });
}

export function useBatchUpdateLessonsStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ courseId, moduleId, isActive }: { courseId?: string; moduleId: string; isActive: boolean }) => {
      const { error } = await supabase
        .from('lms_lessons')
        .update({ is_active: isActive })
        .eq('module_id', moduleId);
      if (error) throw error;
      return { courseId, moduleId, isActive };
    },
    onSuccess: (_, variables) => {
      if (variables.courseId) {
        queryClient.invalidateQueries({ queryKey: ['lms-lessons', variables.courseId] });
      } else {
        queryClient.invalidateQueries({ queryKey: ['lms-lessons'] });
      }
    },
  });
}

export function useCourseProgress(courseId: string | undefined) {
  return useQuery({
    queryKey: ['lms-progress', courseId],
    enabled: !!courseId,
    queryFn: async () => {
      const { data: userRes } = await supabase.auth.getUser();
      const uid = userRes.user?.id;
      if (!uid) return [];
      const { data, error } = await supabase
        .from('lms_progress' as any)
        .select('*')
        .eq('user_id', uid)
        .eq('course_id', courseId!);
      if (error) {
        console.warn('Error fetching lms_progress:', error.message);
        return [];
      }
      return (data || []) as LmsProgress[];
    },
  });
}

export function useAllLmsProgress() {
  return useQuery({
    queryKey: ['lms-all-progress'],
    queryFn: async () => {
      const { data: userRes } = await supabase.auth.getUser();
      const uid = userRes.user?.id;
      if (!uid) return [];
      const { data, error } = await supabase
        .from('lms_progress' as any)
        .select('*')
        .eq('user_id', uid);
      if (error) {
        console.warn('Error fetching all lms_progress:', error.message);
        return [];
      }
      return (data || []) as LmsProgress[];
    },
  });
}

export function useToggleLessonComplete() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      courseId,
      lessonId,
      isCompleted,
    }: {
      courseId: string;
      lessonId: string;
      isCompleted: boolean;
    }) => {
      const { data: userRes } = await supabase.auth.getUser();
      const uid = userRes.user?.id;
      if (!uid) throw new Error('User not authenticated');

      const { error } = await supabase.from('lms_progress' as any).upsert(
        {
          user_id: uid,
          course_id: courseId,
          lesson_id: lessonId,
          is_completed: isCompleted,
          completed_at: isCompleted ? new Date().toISOString() : null,
          last_accessed_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,lesson_id' }
      );
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['lms-progress', variables.courseId] });
      queryClient.invalidateQueries({ queryKey: ['lms-all-progress'] });
      toast.success(
        variables.isCompleted ? 'Materi ditandai selesai! 🎉' : 'Status materi direset',
      );
    },
    onError: (e: Error) => {
      toast.error('Gagal mengubah status: ' + e.message);
    },
  });
}

export function useRecordLessonAccess() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ courseId, lessonId }: { courseId: string; lessonId: string }) => {
      const { data: userRes } = await supabase.auth.getUser();
      const uid = userRes.user?.id;
      if (!uid) return;

      await supabase.from('lms_progress' as any).upsert(
        {
          user_id: uid,
          course_id: courseId,
          lesson_id: lessonId,
          last_accessed_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,lesson_id' }
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['lms-progress', variables.courseId] });
    },
  });
}

export function useReorderLmsModules() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updates: { id: string; order_index: number }[]) => {
      const results = await Promise.all(
        updates.map(({ id, order_index }) =>
          supabase.from('lms_modules' as any).update({ order_index }).eq('id', id)
        )
      );
      const firstError = results.find(r => r.error)?.error;
      if (firstError) throw firstError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lms-modules'] });
      toast.success('Urutan modul berhasil disimpan');
    },
    onError: (e: Error) => toast.error('Gagal: ' + e.message),
  });
}

export function useReorderLmsLessons() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updates: { id: string; order_index: number; module_id?: string | null; parent_lesson_id?: string | null; course_id?: string }[]) => {
      const results = await Promise.all(
        updates.map(({ id, ...fields }) => {
          const cleanFields: Record<string, any> = {};
          if (fields.order_index !== undefined) cleanFields.order_index = fields.order_index;
          if (fields.module_id !== undefined) cleanFields.module_id = fields.module_id;
          if (fields.parent_lesson_id !== undefined) cleanFields.parent_lesson_id = fields.parent_lesson_id;
          if (fields.course_id) cleanFields.course_id = fields.course_id;

          return supabase.from('lms_lessons').update(cleanFields as any).eq('id', id);
        })
      );
      const firstError = results.find(r => r.error)?.error;
      if (firstError) throw firstError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lms-lessons'] });
      queryClient.invalidateQueries({ queryKey: ['lms-all-lessons'] });
      toast.success('Urutan materi berhasil disimpan');
    },
    onError: (e: Error) => toast.error('Gagal: ' + e.message),
  });
}

export function useCourseProgressAdmin(courseId: string | undefined) {
  return useQuery({
    queryKey: ['admin-lms-progress', courseId],
    enabled: !!courseId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('lms_progress' as any)
        .select('*')
        .eq('course_id', courseId!);
      if (error) {
        console.warn('Error fetching all lms_progress for admin:', error.message);
        return [];
      }
      return (data || []) as LmsProgress[];
    },
  });
}

export function useResetCourseProgressAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ courseId, userId }: { courseId: string; userId: string }) => {
      const { error } = await supabase
        .from('lms_progress' as any)
        .delete()
        .eq('course_id', courseId)
        .eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin-lms-progress', variables.courseId] });
      toast.success('Progres siswa berhasil direset');
    },
    onError: (e: Error) => {
      toast.error('Gagal mereset progres: ' + e.message);
    },
  });
}

export function useCourseEnrollmentsAdmin(courseId: string | undefined) {
  return useQuery({
    queryKey: ['admin-lms-enrollments', courseId],
    enabled: !!courseId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('lms_enrollments')
        .select('*')
        .eq('course_id', courseId!);
      if (error) {
        console.warn('Error fetching lms_enrollments for admin:', error.message);
        return [];
      }
      return data as { id: string; user_id: string; course_id: string }[];
    },
  });
}

