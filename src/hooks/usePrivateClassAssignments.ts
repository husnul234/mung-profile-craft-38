import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export type AssignmentStatus = 'assigned' | 'submitted' | 'accepted' | 'rejected' | 'revision_requested';
export type SubmissionType = 'file' | 'link' | 'text';
export type ReviewDecision = 'accepted' | 'rejected' | 'revision_requested';

export type Assignment = {
  id: string;
  enrollment_id: string;
  slot_id: string | null;
  title: string;
  description: string | null;
  instructions_url: string | null;
  deadline: string | null;
  max_score: number;
  status: AssignmentStatus;
  created_at: string;
  updated_at: string;
};

export type Submission = {
  id: string;
  assignment_id: string;
  submission_type: SubmissionType;
  file_url: string | null;
  external_url: string | null;
  content: string | null;
  version: number;
  submitted_at: string;
};

export type AssignmentReview = {
  id: string;
  assignment_id: string;
  submission_id: string | null;
  decision: ReviewDecision;
  score: number | null;
  feedback: string | null;
  reviewed_at: string;
};

// ===== ADMIN: list assignments per enrollment =====
export const useEnrollmentAssignments = (enrollmentId?: string) => {
  const qc = useQueryClient();

  const list = useQuery({
    queryKey: ['assignments', 'enrollment', enrollmentId],
    enabled: !!enrollmentId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('private_class_assignments')
        .select('*')
        .eq('enrollment_id', enrollmentId!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Assignment[];
    },
  });

  const upsert = useMutation({
    mutationFn: async (a: Partial<Assignment> & { enrollment_id: string; title: string }) => {
      if (a.id) {
        const { error } = await supabase.from('private_class_assignments').update(a).eq('id', a.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('private_class_assignments').insert(a as any);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['assignments'] });
      toast.success('Tugas tersimpan');
    },
    onError: (e: any) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('private_class_assignments').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['assignments'] });
      toast.success('Tugas dihapus');
    },
    onError: (e: any) => toast.error(e.message),
  });

  return { ...list, upsert, remove };
};

// ===== MEMBER: my assignments across enrollments =====
export const useMyAssignments = (memberId?: string) => {
  return useQuery({
    queryKey: ['my_assignments', memberId],
    enabled: !!memberId,
    queryFn: async () => {
      // join via enrollment to get program info
      const { data, error } = await supabase
        .from('private_class_assignments')
        .select('*, enrollment:private_class_enrollments!private_class_assignments_enrollment_id_fkey(id, member_id, program:private_class_programs!private_class_enrollments_program_id_fkey(id, title))')
        .order('created_at', { ascending: false });
      if (error) throw error;
      // RLS already filters to own assignments
      return data as (Assignment & { enrollment: { id: string; member_id: string; program: { id: string; title: string } | null } | null })[];
    },
  });
};

// ===== Detail: assignment + submissions + latest review =====
export const useAssignmentDetail = (assignmentId?: string) => {
  return useQuery({
    queryKey: ['assignment_detail', assignmentId],
    enabled: !!assignmentId,
    queryFn: async () => {
      const [aRes, sRes, rRes] = await Promise.all([
        supabase.from('private_class_assignments').select('*').eq('id', assignmentId!).maybeSingle(),
        supabase.from('private_class_submissions').select('*').eq('assignment_id', assignmentId!).order('version', { ascending: false }),
        supabase.from('private_class_assignment_reviews').select('*').eq('assignment_id', assignmentId!).order('reviewed_at', { ascending: false }),
      ]);
      if (aRes.error) throw aRes.error;
      if (sRes.error) throw sRes.error;
      if (rRes.error) throw rRes.error;
      return {
        assignment: aRes.data as Assignment | null,
        submissions: (sRes.data ?? []) as Submission[],
        reviews: (rRes.data ?? []) as AssignmentReview[],
      };
    },
  });
};

// ===== MEMBER: submit =====
export const useSubmitAssignment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      assignment_id: string;
      submission_type: SubmissionType;
      file_url?: string;
      external_url?: string;
      content?: string;
    }) => {
      // get next version
      const { data: existing } = await supabase
        .from('private_class_submissions')
        .select('version')
        .eq('assignment_id', payload.assignment_id)
        .order('version', { ascending: false })
        .limit(1);
      const nextVersion = (existing?.[0]?.version ?? 0) + 1;

      const { error: insErr } = await supabase.from('private_class_submissions').insert({
        ...payload,
        version: nextVersion,
      });
      if (insErr) throw insErr;

      // update assignment status -> submitted
      const { error: upErr } = await supabase
        .from('private_class_assignments')
        .update({ status: 'submitted' })
        .eq('id', payload.assignment_id);
      if (upErr) throw upErr;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['assignment_detail'] });
      qc.invalidateQueries({ queryKey: ['my_assignments'] });
      qc.invalidateQueries({ queryKey: ['assignments'] });
      toast.success('Tugas berhasil dikumpulkan');
    },
    onError: (e: any) => toast.error(e.message),
  });
};

// ===== ADMIN: review =====
export const useReviewAssignment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      assignment_id: string;
      submission_id?: string;
      decision: ReviewDecision;
      score?: number | null;
      feedback?: string;
    }) => {
      const { error: revErr } = await supabase.from('private_class_assignment_reviews').insert(payload);
      if (revErr) throw revErr;

      const { error: upErr } = await supabase
        .from('private_class_assignments')
        .update({ status: payload.decision })
        .eq('id', payload.assignment_id);
      if (upErr) throw upErr;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['assignment_detail'] });
      qc.invalidateQueries({ queryKey: ['assignments'] });
      qc.invalidateQueries({ queryKey: ['my_assignments'] });
      qc.invalidateQueries({ queryKey: ['enrollment_progress'] });
      toast.success('Review tersimpan');
    },
    onError: (e: any) => toast.error(e.message),
  });
};

// ===== Progress per enrollment =====
export const useEnrollmentProgress = (enrollmentId?: string) => {
  return useQuery({
    queryKey: ['enrollment_progress', enrollmentId],
    enabled: !!enrollmentId,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_enrollment_progress', { _enrollment_id: enrollmentId! });
      if (error) throw error;
      const row = (data as any[])?.[0];
      return { total: row?.total ?? 0, accepted: row?.accepted ?? 0, percent: row?.percent ?? 0 };
    },
  });
};
