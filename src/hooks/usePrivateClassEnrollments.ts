import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export type EnrollmentRow = {
  id: string;
  member_id: string;
  program_id: string;
  sessions_remaining: number;
  status: string;
  notes: string | null;
  enrolled_at: string;
  updated_at: string;
  member?: { id: string; full_name: string; user_id: string } | null;
  program?: { id: string; title: string; total_sessions: number } | null;
};

export const usePrivateClassEnrollments = () => {
  const qc = useQueryClient();

  const { data: enrollments = [], isLoading } = useQuery({
    queryKey: ['private_class_enrollments'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('private_class_enrollments')
        .select('*, member:member_profiles!private_class_enrollments_member_id_fkey(id, full_name, user_id), program:private_class_programs!private_class_enrollments_program_id_fkey(id, title, total_sessions)')
        .order('enrolled_at', { ascending: false });
      if (error) throw error;
      return data as EnrollmentRow[];
    },
  });

  const upsert = useMutation({
    mutationFn: async (e: Partial<EnrollmentRow> & { member_id: string; program_id: string }) => {
      const payload: any = {
        member_id: e.member_id,
        program_id: e.program_id,
        sessions_remaining: e.sessions_remaining ?? 1,
        status: e.status ?? 'active',
        notes: e.notes ?? null,
      };
      if (e.id) {
        const { error } = await supabase.from('private_class_enrollments').update(payload).eq('id', e.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('private_class_enrollments').insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['private_class_enrollments'] });
      toast.success('Enrollment tersimpan');
    },
    onError: (e: any) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('private_class_enrollments').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['private_class_enrollments'] });
      toast.success('Enrollment dihapus');
    },
    onError: (e: any) => toast.error(e.message),
  });

  return { enrollments, isLoading, upsert, remove };
};

export const useMyEnrollments = (memberId?: string) => {
  return useQuery({
    queryKey: ['my_enrollments', memberId],
    enabled: !!memberId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('private_class_enrollments')
        .select('*, program:private_class_programs!private_class_enrollments_program_id_fkey(id, title, description, total_sessions, duration_minutes)')
        .eq('member_id', memberId!)
        .order('enrolled_at', { ascending: false });
      if (error) throw error;
      return data as any[];
    },
  });
};
