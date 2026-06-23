import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface LmsCourse {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  sale_url: string | null;
  order_index: number;
  is_active: boolean;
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

export interface LmsLesson {
  id: string;
  course_id: string;
  module_id: string | null;
  parent_lesson_id: string | null;
  title: string;
  content_type: string;
  content: string | null;
  video_url: string | null;
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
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

export function useMyEnrollments() {
  return useQuery({
    queryKey: ['lms-my-enrollments'],
    queryFn: async () => {
      const { data: userRes } = await supabase.auth.getUser();
      const uid = userRes.user?.id;
      if (!uid) return [];
      const { data, error } = await supabase
        .from('lms_enrollments')
        .select('course_id')
        .eq('user_id', uid);
      if (error) throw error;
      return (data || []).map((r: any) => r.course_id as string);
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

export function useLmsCourseMutations() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const create = useMutation({
    mutationFn: async (course: Partial<LmsCourse>) => {
      const { error } = await supabase.from('lms_courses').insert(course as any);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['lms-courses'] }); toast({ title: 'Kursus berhasil ditambahkan' }); },
    onError: (e: Error) => { toast({ title: 'Gagal', description: e.message, variant: 'destructive' }); },
  });

  const update = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<LmsCourse> & { id: string }) => {
      const { error } = await supabase.from('lms_courses').update(updates as any).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['lms-courses'] }); toast({ title: 'Kursus berhasil diupdate' }); },
    onError: (e: Error) => { toast({ title: 'Gagal', description: e.message, variant: 'destructive' }); },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('lms_courses').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['lms-courses'] }); toast({ title: 'Kursus berhasil dihapus' }); },
    onError: (e: Error) => { toast({ title: 'Gagal', description: e.message, variant: 'destructive' }); },
  });

  return { create, update, remove };
}

export function useLmsModuleMutations() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['lms-modules'] });

  const create = useMutation({
    mutationFn: async (m: Partial<LmsModule>) => {
      const { error } = await supabase.from('lms_modules' as any).insert(m as any);
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Modul ditambahkan' }); },
    onError: (e: Error) => toast({ title: 'Gagal', description: e.message, variant: 'destructive' }),
  });

  const update = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<LmsModule> & { id: string }) => {
      const { error } = await supabase.from('lms_modules' as any).update(updates as any).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Modul diupdate' }); },
    onError: (e: Error) => toast({ title: 'Gagal', description: e.message, variant: 'destructive' }),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('lms_modules' as any).delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); queryClient.invalidateQueries({ queryKey: ['lms-lessons'] }); toast({ title: 'Modul dihapus' }); },
    onError: (e: Error) => toast({ title: 'Gagal', description: e.message, variant: 'destructive' }),
  });

  return { create, update, remove };
}

export function useLmsLessonMutations() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const create = useMutation({
    mutationFn: async (lesson: Partial<LmsLesson>) => {
      const { error } = await supabase.from('lms_lessons').insert(lesson as any);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['lms-lessons'] }); toast({ title: 'Pelajaran berhasil ditambahkan' }); },
    onError: (e: Error) => { toast({ title: 'Gagal', description: e.message, variant: 'destructive' }); },
  });

  const update = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<LmsLesson> & { id: string }) => {
      const { error } = await supabase.from('lms_lessons').update(updates as any).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['lms-lessons'] }); toast({ title: 'Pelajaran berhasil diupdate' }); },
    onError: (e: Error) => { toast({ title: 'Gagal', description: e.message, variant: 'destructive' }); },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('lms_lessons').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['lms-lessons'] }); toast({ title: 'Pelajaran berhasil dihapus' }); },
    onError: (e: Error) => { toast({ title: 'Gagal', description: e.message, variant: 'destructive' }); },
  });

  return { create, update, remove };
}
