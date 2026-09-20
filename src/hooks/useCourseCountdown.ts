import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface CourseCountdownConfig {
  is_active: boolean;
  title: string;
  end_date: string; // ISO string or YYYY-MM-DDTHH:mm
  badge_text?: string;
}

const DEFAULT_CONFIG: CourseCountdownConfig = {
  is_active: false,
  title: 'Promo Spesial Berakhir Dalam:',
  end_date: '',
  badge_text: 'Promo Terbatas',
};

export function useCourseCountdown(courseId: string | undefined) {
  return useQuery({
    queryKey: ['lms-course-countdown', courseId],
    enabled: !!courseId,
    queryFn: async (): Promise<CourseCountdownConfig> => {
      if (!courseId) return DEFAULT_CONFIG;
      try {
        const { data, error } = await supabase
          .from('layout_preferences')
          .select('preference_value')
          .eq('preference_key', `lms_countdown_${courseId}`)
          .maybeSingle();

        if (error) {
          console.warn('Error fetching course countdown:', error.message);
          return DEFAULT_CONFIG;
        }

        if (data?.preference_value && typeof data.preference_value === 'object') {
          const val = data.preference_value as any;
          return {
            is_active: Boolean(val.is_active),
            title: typeof val.title === 'string' ? val.title : DEFAULT_CONFIG.title,
            end_date: typeof val.end_date === 'string' ? val.end_date : '',
            badge_text: typeof val.badge_text === 'string' ? val.badge_text : DEFAULT_CONFIG.badge_text,
          };
        }

        return DEFAULT_CONFIG;
      } catch (err) {
        console.warn('Error fetching countdown preference:', err);
        return DEFAULT_CONFIG;
      }
    },
  });
}

export function useCourseCountdownMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      courseId,
      config,
    }: {
      courseId: string;
      config: CourseCountdownConfig;
    }) => {
      const { error } = await supabase
        .from('layout_preferences')
        .upsert(
          {
            preference_key: `lms_countdown_${courseId}`,
            preference_value: config as any,
          },
          { onConflict: 'preference_key' }
        );

      if (error) throw error;
      return { courseId, config };
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['lms-course-countdown', variables.courseId],
      });
      toast.success('Pengaturan countdown berhasil disimpan');
    },
    onError: (e: Error) => {
      toast.error('Gagal menyimpan countdown: ' + e.message);
    },
  });
}
