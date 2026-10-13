import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  validateFileUpload,
  DEFAULT_DOCUMENT_MIME_TYPES,
  DEFAULT_DOCUMENT_EXTENSIONS,
  MAX_FILE_SIZE_20MB,
} from '@/lib/fileValidation';

export type MaterialType = 'file' | 'link' | 'text';

export type ProgramMaterial = {
  id: string;
  program_id: string;
  title: string;
  description: string | null;
  material_type: MaterialType;
  file_url: string | null;
  external_url: string | null;
  content: string | null;
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type SlotMaterial = {
  id: string;
  slot_id: string;
  title: string;
  material_type: MaterialType;
  file_url: string | null;
  external_url: string | null;
  content: string | null;
  order_index: number;
  created_at: string;
  updated_at: string;
};

const BUCKET = 'private-class-materials';

export const uploadMaterialFile = async (file: File, folder: string) => {
  const validation = validateFileUpload(file, {
    allowedMimeTypes: DEFAULT_DOCUMENT_MIME_TYPES,
    allowedExtensions: DEFAULT_DOCUMENT_EXTENSIONS,
    maxSizeBytes: MAX_FILE_SIZE_20MB,
  });

  if (!validation.valid) {
    toast.error(validation.error || 'Berkas tidak valid');
    throw new Error(validation.error || 'Berkas tidak valid');
  }

  const ext = validation.sanitizedFilename.split('.').pop();
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file);
  if (error) throw error;
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
};

// ===== PROGRAM MATERIALS =====
export const useProgramMaterials = (programId?: string) => {
  const qc = useQueryClient();

  const list = useQuery({
    queryKey: ['program_materials', programId],
    enabled: !!programId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('private_class_program_materials')
        .select('*')
        .eq('program_id', programId!)
        .order('order_index', { ascending: true });
      if (error) throw error;
      return data as ProgramMaterial[];
    },
  });

  const upsert = useMutation({
    mutationFn: async (m: Partial<ProgramMaterial> & { program_id: string; title: string }) => {
      if (m.id) {
        const { error } = await supabase.from('private_class_program_materials').update(m).eq('id', m.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('private_class_program_materials').insert(m as any);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['program_materials'] });
      toast.success('Materi tersimpan');
    },
    onError: (e: any) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('private_class_program_materials').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['program_materials'] });
      toast.success('Materi dihapus');
    },
    onError: (e: any) => toast.error(e.message),
  });

  return { ...list, upsert, remove };
};

// Member: ambil semua materi dari program-program yang dia ikuti
export const useMyProgramMaterials = (programIds: string[]) => {
  return useQuery({
    queryKey: ['my_program_materials', programIds.sort().join(',')],
    enabled: programIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('private_class_program_materials')
        .select('*, program:private_class_programs!private_class_program_materials_program_id_fkey(id, title)')
        .in('program_id', programIds)
        .eq('is_active', true)
        .order('order_index', { ascending: true });
      if (error) throw error;
      return data as (ProgramMaterial & { program: { id: string; title: string } | null })[];
    },
  });
};

// ===== SLOT MATERIALS =====
export const useSlotMaterials = (slotId?: string) => {
  const qc = useQueryClient();

  const list = useQuery({
    queryKey: ['slot_materials', slotId],
    enabled: !!slotId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('private_class_slot_materials')
        .select('*')
        .eq('slot_id', slotId!)
        .order('order_index', { ascending: true });
      if (error) throw error;
      return data as SlotMaterial[];
    },
  });

  const upsert = useMutation({
    mutationFn: async (m: Partial<SlotMaterial> & { slot_id: string; title: string }) => {
      if (m.id) {
        const { error } = await supabase.from('private_class_slot_materials').update(m).eq('id', m.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('private_class_slot_materials').insert(m as any);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['slot_materials'] });
      toast.success('Materi sesi tersimpan');
    },
    onError: (e: any) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('private_class_slot_materials').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['slot_materials'] });
      toast.success('Materi sesi dihapus');
    },
    onError: (e: any) => toast.error(e.message),
  });

  return { ...list, upsert, remove };
};
