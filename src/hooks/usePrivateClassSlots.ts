import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export type SlotRow = {
  id: string;
  program_id: string | null;
  enrollment_id: string | null;
  start_time: string;
  end_time: string;
  status: 'available' | 'booked' | 'completed' | 'cancelled';
  student_id: string | null;
  meet_link: string | null;
  materials_url: string | null;
  notes: string | null;
  session_number: number | null;
  created_at: string;
  updated_at: string;
  program?: { id: string; title: string } | null;
  student?: { id: string; full_name: string } | null;
};

export type PublicSlotRow = {
  id: string;
  program_id: string | null;
  program_title: string | null;
  start_time: string;
  end_time: string;
  status: 'available' | 'booked' | 'completed' | 'cancelled';
};

export const usePrivateClassSlots = () => {
  const qc = useQueryClient();

  const { data: slots = [], isLoading } = useQuery({
    queryKey: ['private_class_slots'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('private_class_slots')
        .select('*, program:private_class_programs!private_class_slots_program_id_fkey(id, title), student:member_profiles!private_class_slots_student_id_fkey(id, full_name)')
        .order('start_time', { ascending: true });
      if (error) throw error;
      return data as SlotRow[];
    },
  });

  const upsert = useMutation({
    mutationFn: async (s: Partial<SlotRow> & { start_time: string; end_time: string }) => {
      const payload: any = { ...s };
      delete payload.program;
      delete payload.student;
      if (s.id) {
        const { error } = await supabase.from('private_class_slots').update(payload).eq('id', s.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('private_class_slots').insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['private_class_slots'] });
      qc.invalidateQueries({ queryKey: ['member_slots'] });
      toast.success('Slot tersimpan');
    },
    onError: (e: any) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('private_class_slots').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['private_class_slots'] });
      toast.success('Slot dihapus');
    },
    onError: (e: any) => toast.error(e.message),
  });

  return { slots, isLoading, upsert, remove };
};

export const useMemberSlots = (memberId?: string) => {
  const qc = useQueryClient();

  const myUpcoming = useQuery({
    queryKey: ['member_slots', 'mine', memberId],
    enabled: !!memberId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('private_class_slots')
        .select('*, program:private_class_programs!private_class_slots_program_id_fkey(id, title)')
        .eq('student_id', memberId!)
        .order('start_time', { ascending: true });
      if (error) throw error;
      return data as SlotRow[];
    },
  });

  const available = useQuery({
    queryKey: ['member_slots', 'available'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('private_class_slots')
        .select('*, program:private_class_programs!private_class_slots_program_id_fkey(id, title)')
        .eq('status', 'available')
        .gte('start_time', new Date().toISOString())
        .order('start_time', { ascending: true });
      if (error) throw error;
      return data as SlotRow[];
    },
  });

  const publicSchedule = useQuery({
    queryKey: ['member_slots', 'public-schedule'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('member_private_class_schedule')
        .select('*')
        .gte('start_time', new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString())
        .order('start_time', { ascending: true });
      if (error) throw error;
      return data as PublicSlotRow[];
    },
  });

  const book = useMutation({
    mutationFn: async ({ slotId, enrollmentId }: { slotId: string; enrollmentId?: string }) => {
      if (!memberId) throw new Error('Member tidak ditemukan');
      const payload: any = { status: 'booked', student_id: memberId };
      if (enrollmentId) payload.enrollment_id = enrollmentId;
      const { error } = await supabase
        .from('private_class_slots')
        .update(payload)
        .eq('id', slotId)
        .eq('status', 'available');
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['member_slots'] });
      qc.invalidateQueries({ queryKey: ['my_enrollments'] });
      toast.success('Slot berhasil di-book');
    },
    onError: (e: any) => toast.error(e.message),
  });

  return { myUpcoming, available, publicSchedule, book };
};
