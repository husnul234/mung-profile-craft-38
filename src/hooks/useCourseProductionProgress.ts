import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { type LmsModule, type LmsLesson } from './useLms';

export interface CourseProductionConfig {
  completed_lesson_ids: string[];
  manual_completed_module_ids: string[];
  target_lessons_count?: number | null;
  target_launch_date?: string | null;
}

const DEFAULT_CONFIG: CourseProductionConfig = {
  completed_lesson_ids: [],
  manual_completed_module_ids: [],
  target_lessons_count: null,
  target_launch_date: null,
};

export function useCourseProductionProgress(
  courseId: string | undefined,
  modules: LmsModule[] = [],
  lessons: LmsLesson[] = [],
  fallbackLaunchDate?: string | null
) {
  const queryClient = useQueryClient();
  const queryKey = ['lms-course-production-progress', courseId];

  // Fetch production progress from layout_preferences
  const { data: config = DEFAULT_CONFIG, isLoading } = useQuery({
    queryKey,
    enabled: !!courseId,
    queryFn: async (): Promise<CourseProductionConfig> => {
      if (!courseId) return DEFAULT_CONFIG;
      try {
        const { data, error } = await supabase
          .from('layout_preferences')
          .select('preference_value')
          .eq('preference_key', `lms_readiness_${courseId}`)
          .maybeSingle();

        if (error) {
          console.warn('Error fetching course readiness preference:', error.message);
          return DEFAULT_CONFIG;
        }

        if (data?.preference_value && typeof data.preference_value === 'object') {
          const val = data.preference_value as any;
          return {
            completed_lesson_ids: Array.isArray(val.completed_lesson_ids) ? val.completed_lesson_ids : [],
            manual_completed_module_ids: Array.isArray(val.manual_completed_module_ids) ? val.manual_completed_module_ids : [],
            target_lessons_count: typeof val.target_lessons_count === 'number' ? val.target_lessons_count : null,
            target_launch_date: typeof val.target_launch_date === 'string' ? val.target_launch_date : null,
          };
        }

        return DEFAULT_CONFIG;
      } catch (err) {
        console.warn('Failed to load readiness preferences:', err);
        return DEFAULT_CONFIG;
      }
    },
  });

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async (newConfig: CourseProductionConfig) => {
      if (!courseId) throw new Error('Course ID tidak ditemukan');
      const { error } = await supabase
        .from('layout_preferences')
        .upsert(
          {
            preference_key: `lms_readiness_${courseId}`,
            preference_value: newConfig as any,
          },
          { onConflict: 'preference_key' }
        );

      if (error) throw error;
      return newConfig;
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(queryKey, saved);
    },
    onError: (err: any) => {
      toast.error('Gagal menyimpan status progres: ' + err.message);
    },
  });

  // Calculate effectively completed lesson IDs.
  // If user hasn't explicitly set any completed lessons yet (first time),
  // fallback to considering lessons that are already `is_active: true` as completed.
  const hasInitialized = config.completed_lesson_ids.length > 0 || config.manual_completed_module_ids.length > 0;
  
  const completedLessonIdsSet = new Set<string>(
    hasInitialized
      ? config.completed_lesson_ids
      : lessons.filter(l => l.is_active).map(l => l.id)
  );

  const isLessonCompleted = (lessonId: string): boolean => {
    return completedLessonIdsSet.has(lessonId);
  };

  const isModuleCompleted = (mod: LmsModule): boolean => {
    if (config.manual_completed_module_ids.includes(mod.id)) return true;
    const modLessons = lessons.filter(l => l.module_id === mod.id);
    if (modLessons.length === 0) return false;
    return modLessons.every(l => isLessonCompleted(l.id));
  };

  // Toggle single lesson
  const toggleLesson = (lessonId: string, forceStatus?: boolean) => {
    const isCurrentlyDone = completedLessonIdsSet.has(lessonId);
    const targetDone = forceStatus !== undefined ? forceStatus : !isCurrentlyDone;

    const nextIds = new Set(completedLessonIdsSet);
    if (targetDone) {
      nextIds.add(lessonId);
    } else {
      nextIds.delete(lessonId);
    }

    const newConfig: CourseProductionConfig = {
      ...config,
      completed_lesson_ids: Array.from(nextIds),
    };

    saveMutation.mutate(newConfig);
    return targetDone;
  };

  // Batch mark lessons in a module
  const batchMarkLessonsInModule = (moduleId: string, markCompleted: boolean) => {
    const modLessons = lessons.filter(l => l.module_id === moduleId);
    if (modLessons.length === 0) return;

    const nextIds = new Set(completedLessonIdsSet);
    modLessons.forEach(l => {
      if (markCompleted) nextIds.add(l.id);
      else nextIds.delete(l.id);
    });

    const nextManualModules = new Set(config.manual_completed_module_ids);
    if (markCompleted) {
      nextManualModules.add(moduleId);
    } else {
      nextManualModules.delete(moduleId);
    }

    const newConfig: CourseProductionConfig = {
      ...config,
      completed_lesson_ids: Array.from(nextIds),
      manual_completed_module_ids: Array.from(nextManualModules),
    };

    saveMutation.mutate(newConfig);
    toast.success(
      markCompleted
        ? `Semua materi (${modLessons.length}) di modul ini ditandai selesai! 🎉`
        : `Semua materi di modul ini diubah ke status belum selesai.`
    );
  };

  // Toggle manual module status
  const toggleManualModule = (moduleId: string, forceStatus?: boolean) => {
    const isCurrentlyManualDone = config.manual_completed_module_ids.includes(moduleId);
    const targetDone = forceStatus !== undefined ? forceStatus : !isCurrentlyManualDone;

    const nextManualModules = new Set(config.manual_completed_module_ids);
    if (targetDone) {
      nextManualModules.add(moduleId);
    } else {
      nextManualModules.delete(moduleId);
    }

    const newConfig: CourseProductionConfig = {
      ...config,
      manual_completed_module_ids: Array.from(nextManualModules),
    };

    saveMutation.mutate(newConfig);
    return targetDone;
  };

  // Update target config
  const updateTargetConfig = (updates: { target_lessons_count?: number | null; target_launch_date?: string | null }) => {
    const newConfig: CourseProductionConfig = {
      ...config,
      ...updates,
    };
    saveMutation.mutate(newConfig, {
      onSuccess: () => {
        toast.success('Pengaturan target peluncuran berhasil disimpan');
      }
    });
  };

  // Statistics
  const actualLessonsCount = lessons.length;
  const targetLessonsCount = config.target_lessons_count || null;
  const totalLessonsPlanned = targetLessonsCount && targetLessonsCount > actualLessonsCount
    ? targetLessonsCount
    : actualLessonsCount;

  const completedLessonsCount = lessons.filter(l => isLessonCompleted(l.id)).length;
  const pendingLessons = lessons.filter(l => !isLessonCompleted(l.id));
  const completedLessons = lessons.filter(l => isLessonCompleted(l.id));

  const lessonsPercent = totalLessonsPlanned > 0
    ? Math.min(100, Math.round((completedLessonsCount / totalLessonsPlanned) * 100))
    : 0;

  const totalModules = modules.length;
  const completedModulesCount = modules.filter(m => isModuleCompleted(m)).length;
  const modulesPercent = totalModules > 0
    ? Math.round((completedModulesCount / totalModules) * 100)
    : 0;

  // Launch Date calculation
  const effectiveLaunchDate = config.target_launch_date || fallbackLaunchDate || null;
  let daysUntilLaunch: number | null = null;
  let isLaunchOverdue = false;

  if (effectiveLaunchDate) {
    try {
      const targetTime = new Date(effectiveLaunchDate).getTime();
      const now = new Date().getTime();
      const diffMs = targetTime - now;
      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      daysUntilLaunch = diffDays;
      if (diffMs < 0) isLaunchOverdue = true;
    } catch (e) {
      console.warn('Error parsing launch date:', e);
    }
  }

  // Dynamic Motivational Message
  let motivationalMessage = '💡 Buat materi pertama dan wujudkan ecourse impianmu!';
  if (lessonsPercent >= 100) {
    motivationalMessage = '🎉 Luar biasa! Seluruh materi kelas telah 100% tuntas dan siap rilis!';
  } else if (lessonsPercent >= 80) {
    motivationalMessage = `🚀 Sedikit lagi! Tinggal ${totalLessonsPlanned - completedLessonsCount} materi lagi untuk siap 100%!`;
  } else if (lessonsPercent >= 50) {
    motivationalMessage = `⚡ Keren! Sudah lebih dari separuh materi tuntas (${completedLessonsCount}/${totalLessonsPlanned}). Pertahankan ritme!`;
  } else if (lessonsPercent >= 25) {
    motivationalMessage = `🔥 Awal yang mantap! ${completedLessonsCount} materi beres, lanjut gas materi berikutnya!`;
  } else if (completedLessonsCount > 0) {
    motivationalMessage = `🌱 Langkah pertama dimulai! ${completedLessonsCount} materi sudah siap.`;
  }

  return {
    isLoading,
    isSaving: saveMutation.isPending,
    config,
    // Status checks
    isLessonCompleted,
    isModuleCompleted,
    // Mutations
    toggleLesson,
    batchMarkLessonsInModule,
    toggleManualModule,
    updateTargetConfig,
    // Counts & Stats
    actualLessonsCount,
    targetLessonsCount,
    totalLessonsPlanned,
    completedLessonsCount,
    pendingLessons,
    completedLessons,
    lessonsPercent,
    totalModules,
    completedModulesCount,
    modulesPercent,
    // Launch Date & Motivations
    effectiveLaunchDate,
    daysUntilLaunch,
    isLaunchOverdue,
    motivationalMessage,
  };
}
