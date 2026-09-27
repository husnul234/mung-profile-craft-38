import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/components/admin/AdminLayout';
import {
  useLmsCourses, useLmsModules, useLmsLessons,
  useLmsCourseMutations, useLmsModuleMutations, useLmsLessonMutations,
  useReorderLmsModules, useReorderLmsLessons,
  useBatchUpdateModulesStatus, useBatchUpdateLessonsStatus,
  useCourseProgressAdmin, useCourseEnrollmentsAdmin, useResetCourseProgressAdmin,
  slugifyCourse,
  type LmsModule, type LmsLesson
} from '@/hooks/useLms';
import { useConfirmDialog } from '@/hooks/useConfirmDialog';
import { useCourseCountdown, useCourseCountdownMutation, type CourseCountdownConfig } from '@/hooks/useCourseCountdown';
import { CourseCountdown } from '@/components/lms/CourseCountdown';
import { useAdminMembersWithEmail } from '@/hooks/useAdminMembersWithEmail';
import { useCourseProductionProgress } from '@/hooks/useCourseProductionProgress';
import { CourseProductionTracker } from '@/components/lms/CourseProductionTracker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Progress } from '@/components/ui/progress';
import { ChevronLeft, Plus, Save, Trash2, Video, FileText, FolderOpen, GripVertical, Menu, RefreshCw, ChevronDown, ChevronRight, ExternalLink, Layers, CheckCircle2, AlertTriangle, Flame, Clock, Link as LinkIcon, Copy, Sparkles, Circle, Target, Check, Rocket } from 'lucide-react';
import { RichTextEditor } from '@/components/RichTextEditor';

import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { toast } from 'sonner';

// --- Sortable Module Item ---
function SortableLessonItem({
  lesson,
  isDone,
  isLessonActive,
  onSelectLesson,
  onToggleLessonCompleted
}: {
  lesson: LmsLesson;
  isDone: boolean;
  isLessonActive: boolean;
  onSelectLesson: (l: LmsLesson) => void;
  onToggleLessonCompleted?: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: 'les-' + lesson.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  return (
    <div ref={setNodeRef} style={style} className={`flex items-start gap-1 p-1.5 rounded cursor-pointer text-sm group ${isLessonActive ? 'bg-primary/15 border-l-2 border-primary text-primary font-medium' : 'hover:bg-muted'}`} onClick={() => onSelectLesson(lesson)}>
      <div {...attributes} {...listeners} className="cursor-grab mt-0.5 opacity-40 hover:opacity-100"><GripVertical className="w-3.5 h-3.5 text-muted-foreground" /></div>
      <button
        type="button"
        className="p-0.5 mt-0.5 rounded hover:bg-muted-foreground/10 transition-colors shrink-0"
        onClick={(e) => {
          e.stopPropagation();
          onToggleLessonCompleted?.(lesson.id);
        }}
        title={isDone ? 'Materi selesai (Klik untuk ubah status)' : 'Tandai materi selesai'}
      >
        {isDone ? (
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 hover:opacity-80" />
        ) : (
          <Circle className="w-3.5 h-3.5 text-muted-foreground/50 hover:text-emerald-500" />
        )}
      </button>
      {lesson.content_type === 'video' ? <Video className={`w-3 h-3 shrink-0 mt-1 ${isLessonActive ? 'text-primary' : 'text-muted-foreground'}`} /> : <FileText className={`w-3 h-3 shrink-0 mt-1 ${isLessonActive ? 'text-primary' : 'text-muted-foreground'}`} />}
      <span className={`flex-1 leading-tight break-words ${isDone && !isLessonActive ? 'text-foreground' : isLessonActive ? 'text-primary' : 'text-muted-foreground'}`}>{lesson.title || 'Materi Tanpa Judul'}</span>
      {lesson.is_free_preview && <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-[9px] px-1.5 py-0 shrink-0 font-medium">Free</Badge>}
      {!lesson.is_active && <Badge variant="outline" className="text-[8px] shrink-0">Draft</Badge>}
    </div>
  );
}

function SortableModuleItem({
  module,
  lessons,
  isActive,
  onSelect,
  onSelectLesson,
  onAddLesson,
  isLessonCompleted,
  onToggleLessonCompleted,
  isModuleCompleted,
  activeLessonId,
}: {
  module: LmsModule;
  lessons: LmsLesson[];
  isActive: boolean;
  onSelect: () => void;
  onSelectLesson: (l: LmsLesson) => void;
  onAddLesson: () => void;
  isLessonCompleted?: (id: string) => boolean;
  onToggleLessonCompleted?: (id: string) => void;
  isModuleCompleted?: (mod: LmsModule) => boolean;
  activeLessonId?: string;
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: 'mod-' + module.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };
  const modDone = isModuleCompleted?.(module);

  return (
    <div ref={setNodeRef} style={style} className={`border rounded-md mb-2 overflow-hidden shrink-0 bg-background ${isActive ? 'ring-1 ring-primary' : ''}`}>
      <div className={`flex items-center gap-2 p-2 ${isActive ? 'bg-primary/10' : 'bg-muted/30'}`}>
        <div {...attributes} {...listeners} className="cursor-grab p-1 hover:bg-muted rounded"><GripVertical className="w-4 h-4 text-muted-foreground" /></div>
        <div className="flex-1 min-w-0 cursor-pointer flex items-center gap-2 pr-1" onClick={onSelect}>
          <FolderOpen className="w-4 h-4 shrink-0 text-primary" />
          <span className="font-semibold text-sm leading-tight line-clamp-2 flex-1" title={module.title || 'Modul Tanpa Judul'}>{module.title || 'Modul Tanpa Judul'}</span>
          {modDone && (
            <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-[9px] px-1 py-0 shrink-0 font-medium gap-0.5">
              <Check className="w-2.5 h-2.5" /> Tuntas
            </Badge>
          )}
          {!module.is_active && <Badge variant="secondary" className="text-[10px] shrink-0">Draft</Badge>}
        </div>
        <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }}>
          {isExpanded ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
        </Button>
      </div>
      {isExpanded && (
        <div className="p-2 space-y-1 bg-muted/5 border-t">
          {lessons.length === 0 && <p className="text-xs text-muted-foreground p-1">Belum ada materi.</p>}
          <SortableContext items={lessons.map(l => 'les-' + l.id)} strategy={verticalListSortingStrategy}>
            {lessons.map(l => {
              const isDone = isLessonCompleted?.(l.id) || false;
              const isLessonActive = activeLessonId ? activeLessonId === l.id : false;
              return (
                <SortableLessonItem
                  key={l.id}
                  lesson={l}
                  isDone={isDone}
                  isLessonActive={isLessonActive}
                  onSelectLesson={onSelectLesson}
                  onToggleLessonCompleted={onToggleLessonCompleted}
                />
              );
            })}
          </SortableContext>
          <Button variant="ghost" size="sm" className="w-full h-7 text-xs justify-start text-muted-foreground mt-1" onClick={onAddLesson}>
            <Plus className="w-3 h-3 mr-1" /> Tambah Materi
          </Button>
        </div>
      )}
    </div>
  );
}

export default function AdminLmsCourseStudio() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  
  const { data: courses, isLoading: loadingCourses } = useLmsCourses();
  const course = courses?.find(c => c.id === courseId);

  const { data: modules = [], isLoading: loadingModules } = useLmsModules(courseId);
  const { data: lessons = [], isLoading: loadingLessons } = useLmsLessons(courseId);
  
  // Analitik & Peserta Hooks
  const { data: progressRecords = [] } = useCourseProgressAdmin(courseId);
  const { data: explicitEnrollments = [] } = useCourseEnrollmentsAdmin(courseId);
  const { data: allMembers = [] } = useAdminMembersWithEmail();
  const resetProgress = useResetCourseProgressAdmin();

  const { update: updateCourse } = useLmsCourseMutations();
  const { create: createModule, update: updateModule, remove: removeModule } = useLmsModuleMutations();
  const { create: createLesson, update: updateLesson, remove: removeLesson } = useLmsLessonMutations();
  const reorderModules = useReorderLmsModules();
  const reorderLessons = useReorderLmsLessons();
  const batchUpdateModules = useBatchUpdateModulesStatus();
  const batchUpdateLessons = useBatchUpdateLessonsStatus();
  const { confirm, ConfirmDialog } = useConfirmDialog();

  const { data: savedCountdown } = useCourseCountdown(courseId);
  const countdownMutation = useCourseCountdownMutation();
  const [countdownConfig, setCountdownConfig] = useState<CourseCountdownConfig>({
    is_active: false,
    title: 'Penawaran Spesial Berakhir Dalam:',
    end_date: '',
    badge_text: 'Promo Terbatas',
  });

  React.useEffect(() => {
    if (savedCountdown) {
      setCountdownConfig(savedCountdown);
    }
  }, [savedCountdown]);

  // Hook Manajemen Progres Produksi & Kesiapan Peluncuran (Creator Mode)
  const production = useCourseProductionProgress(
    courseId,
    modules,
    lessons,
    countdownConfig.end_date || savedCountdown?.end_date
  );

  const [activeItem, setActiveItem] = useState<{ type: 'course' | 'module' | 'lesson'; id?: string; data?: any }>({ type: 'course' });
  const [editorData, setEditorData] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  React.useEffect(() => {
    if (activeItem.type === 'course' && course) setEditorData({ ...course });
    else if (activeItem.type === 'module' && activeItem.data) setEditorData({ ...activeItem.data });
    else if (activeItem.type === 'lesson' && activeItem.data) setEditorData({ ...activeItem.data });
    else setEditorData(null);
  }, [activeItem, course]);

  // Statistik Modul untuk Global Toggle di Pengaturan Kursus
  const totalModules = modules.length;
  const activeModulesCount = modules.filter(m => m.is_active).length;
  const allModulesActive = totalModules > 0 && activeModulesCount === totalModules;
  const someModulesActive = activeModulesCount > 0 && activeModulesCount < totalModules;

  const handleToggleAllModules = async (targetActive: boolean) => {
    if (!course) return;
    if (totalModules === 0) {
      toast.info('Belum ada modul yang dibuat di kursus ini.');
      return;
    }
    const ok = await confirm({
      title: targetActive ? 'Publikasikan Semua Modul?' : 'Jadikan Semua Modul Draft?',
      description: targetActive
        ? `Apakah Anda yakin ingin mempublikasikan seluruh modul (${totalModules} modul) sekaligus? Seluruh modul akan langsung tampil di silabus peserta.`
        : `Apakah Anda yakin ingin menonaktifkan seluruh modul (${totalModules} modul) menjadi Draft? Modul tidak akan terlihat oleh peserta di silabus publik.`,
      confirmText: targetActive ? 'Ya, Publikasikan Semua' : 'Ya, Jadikan Draft',
      cancelText: 'Batal',
      variant: targetActive ? 'default' : 'warning',
      icon: targetActive ? 'check' : 'alert',
    });

    if (ok) {
      batchUpdateModules.mutate(
        { courseId: course.id, isActive: targetActive },
        {
          onSuccess: () => {
            toast.success(
              targetActive
                ? `Berhasil mempublikasikan seluruh modul (${totalModules} modul).`
                : `Seluruh modul (${totalModules} modul) berhasil diubah menjadi Draft.`
            );
          },
          onError: (err: any) => {
            toast.error(`Gagal mengubah status modul: ${err.message}`);
          }
        }
      );
    }
  };

  // Statistik Materi untuk Global Toggle di Edit Modul
  const currentModuleLessons = useMemo(() => {
    if (!editorData?.id || activeItem.type !== 'module') return [];
    return lessons.filter(l => l.module_id === editorData.id);
  }, [lessons, editorData?.id, activeItem.type]);

  const totalModLessons = currentModuleLessons.length;
  const activeModLessonsCount = currentModuleLessons.filter(l => l.is_active).length;
  const allModLessonsActive = totalModLessons > 0 && activeModLessonsCount === totalModLessons;
  const someModLessonsActive = activeModLessonsCount > 0 && activeModLessonsCount < totalModLessons;

  const handleToggleAllLessonsInModule = async (targetActive: boolean) => {
    if (!course || !editorData?.id) {
      toast.info('Simpan modul terlebih dahulu sebelum mengatur publikasi materi.');
      return;
    }
    if (totalModLessons === 0) {
      toast.info('Belum ada materi di dalam modul ini.');
      return;
    }
    const ok = await confirm({
      title: targetActive ? 'Publikasikan Semua Materi?' : 'Jadikan Semua Materi Draft?',
      description: targetActive
        ? `Apakah Anda yakin ingin mempublikasikan seluruh materi (${totalModLessons} materi) di dalam modul "${editorData.title || 'ini'}"? Siswa yang berhak akan langsung dapat mengaksesnya.`
        : `Apakah Anda yakin ingin mengubah seluruh materi (${totalModLessons} materi) di dalam modul "${editorData.title || 'ini'}" menjadi Draft? Materi tidak akan dapat diakses oleh siswa.`,
      confirmText: targetActive ? 'Ya, Publikasikan Semua' : 'Ya, Jadikan Draft',
      cancelText: 'Batal',
      variant: targetActive ? 'default' : 'warning',
      icon: targetActive ? 'check' : 'alert',
    });

    if (ok) {
      batchUpdateLessons.mutate(
        { courseId: course.id, moduleId: editorData.id, isActive: targetActive },
        {
          onSuccess: () => {
            toast.success(
              targetActive
                ? `Seluruh materi (${totalModLessons} materi) dalam modul berhasil dipublikasikan.`
                : `Seluruh materi (${totalModLessons} materi) dalam modul berhasil diubah ke mode Draft.`
            );
          },
          onError: (err: any) => {
            toast.error(`Gagal mengubah status materi: ${err.message}`);
          }
        }
      );
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const activeId = String(active.id);
      const overId = String(over.id);

      if (activeId.startsWith('mod-') && overId.startsWith('mod-')) {
        const oldIndex = modules.findIndex(m => 'mod-' + m.id === activeId);
        const newIndex = modules.findIndex(m => 'mod-' + m.id === overId);
        const newOrder = arrayMove(modules, oldIndex, newIndex);
        
        const updates = newOrder.map((m, idx) => ({ id: m.id, order_index: idx }));
        reorderModules.mutate(updates);
      } else if (activeId.startsWith('les-') && overId.startsWith('les-')) {
        const oldIndex = lessons.findIndex(l => 'les-' + l.id === activeId);
        const newIndex = lessons.findIndex(l => 'les-' + l.id === overId);
        
        if (oldIndex !== -1 && newIndex !== -1) {
          const modId = lessons[oldIndex].module_id;
          const modLessons = lessons.filter(l => l.module_id === modId).sort((a,b) => a.order_index - b.order_index);
          const oldLocalIndex = modLessons.findIndex(l => 'les-' + l.id === activeId);
          const newLocalIndex = modLessons.findIndex(l => 'les-' + l.id === overId);
          
          if (oldLocalIndex !== -1 && newLocalIndex !== -1) {
            const newOrder = arrayMove(modLessons, oldLocalIndex, newLocalIndex);
            const updates = newOrder.map((l, idx) => ({ id: l.id, order_index: idx }));
            reorderLessons.mutate(updates);
          }
        }
      }
    }
  };

  const handleSave = () => {
    if (!editorData) return;
    if (activeItem.type === 'course') {
      updateCourse.mutate(editorData);
      if (course?.id) {
        countdownMutation.mutate({ courseId: course.id, config: countdownConfig });
      }
    } else if (activeItem.type === 'module') {
      if (editorData.id) updateModule.mutate(editorData);
      else createModule.mutate(editorData, { onSuccess: () => setActiveItem({ type: 'course' }) });
    } else if (activeItem.type === 'lesson') {
      if (editorData.id) updateLesson.mutate(editorData);
      else createLesson.mutate(editorData, { onSuccess: () => setActiveItem({ type: 'course' }) });
    }
  };

  const handleDelete = async () => {
    if (!editorData || !editorData.id) return;
    const isMod = activeItem.type === 'module';
    const ok = await confirm({
      title: isMod ? 'Hapus Modul Ini?' : 'Hapus Materi Ini?',
      description: isMod
        ? `Modul "${editorData.title || 'Tanpa Judul'}" beserta seluruh materi di dalamnya akan dihapus secara permanen dari kurikulum.`
        : `Materi "${editorData.title || 'Tanpa Judul'}" akan dihapus secara permanen dari kurikulum.`,
      confirmText: 'Ya, Hapus Permanen',
      cancelText: 'Batal',
      variant: 'destructive',
      icon: 'trash',
    });

    if (ok) {
      if (isMod) {
        removeModule.mutate(editorData.id, {
          onSuccess: () => setActiveItem({ type: 'course' }),
        });
      } else {
        removeLesson.mutate(editorData.id, {
          onSuccess: () => setActiveItem({ type: 'course' }),
        });
      }
    }
  };

  const handleResetProgress = async (student: any) => {
    if (!course) return;
    const ok = await confirm({
      title: 'Reset Progres Belajar Siswa?',
      description: `Yakin ingin me-reset 0% progres belajar untuk ${student.full_name || 'siswa ini'}? Seluruh riwayat penyelesaian materi akan dihapus permanen.`,
      confirmText: 'Ya, Reset 0%',
      cancelText: 'Batal',
      variant: 'destructive',
      icon: 'refresh',
    });
    if (ok) {
      resetProgress.mutate(
        { courseId: course.id, userId: student.user_id },
        {
          onSuccess: () => {
            toast.success(`Progres belajar ${student.full_name || 'siswa'} berhasil di-reset ke 0%.`);
          },
          onError: (err: any) => {
            toast.error(`Gagal me-reset progres: ${err.message}`);
          },
        }
      );
    }
  };

  const onSelectFromMenu = (type: any, data: any, id: string) => {
    setActiveItem({ type, data, id });
    setMobileMenuOpen(false);
  };

  const sortedModules = [...modules].sort((a, b) => a.order_index - b.order_index);

  // Analitik & Peserta Data
  const analyticsData = useMemo(() => {
    const enrolledUserIds = new Set(explicitEnrollments.map(e => e.user_id));
    const totalLessons = lessons.length;
    
    // Menampilkan hanya peserta yang ditambahkan secara manual (Enroll) atau punya progres
    const usersWithAccess = allMembers.filter(m => 
      enrolledUserIds.has(m.user_id) || progressRecords.some(p => p.user_id === m.user_id)
    );

    const students = usersWithAccess.map(u => {
      const uProgress = progressRecords.filter(p => p.user_id === u.user_id && p.is_completed);
      const completedCount = uProgress.length;
      const percent = totalLessons > 0 ? Math.min(100, Math.round((completedCount / totalLessons) * 100)) : 0;
      return { ...u, completedCount, percent };
    });

    const activeStudents = students.filter(s => s.completedCount > 0).length;
    const avgPercent = students.length > 0 
      ? Math.round(students.reduce((acc, s) => acc + s.percent, 0) / students.length)
      : 0;

    return { totalLessons, students, activeStudents, avgPercent };
  }, [lessons, explicitEnrollments, allMembers, progressRecords]);

  if (loadingCourses || loadingModules || loadingLessons) {
    return <AdminLayout title="Studio"><Skeleton className="w-full h-[calc(100vh-100px)]" /></AdminLayout>;
  }

  if (!course) {
    return <AdminLayout title="Error"><div className="p-8 text-center">Kursus tidak ditemukan.</div></AdminLayout>;
  }

  const CurriculumTree = (
    <>
      {/* Mini Readiness Progress Card di Sidebar */}
      <div className="mb-3 p-2.5 rounded-lg border border-border/70 bg-card/60 shadow-sm space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold flex items-center gap-1 text-primary">
            <Target className="w-3.5 h-3.5" />
            {production.lessonsPercent}% Siap
          </span>
          <span className="text-[10px] text-muted-foreground font-medium">
            {production.completedLessonsCount}/{production.totalLessonsPlanned} Selesai
          </span>
        </div>
        <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${production.lessonsPercent}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-0.5">
          <span>{production.completedModulesCount}/{production.totalModules} Modul Tuntas</span>
          {production.daysUntilLaunch !== null && (
            <span className={`font-semibold flex items-center gap-0.5 ${production.daysUntilLaunch <= 3 ? 'text-amber-500 font-bold' : ''}`}>
              <Clock className="w-2.5 h-2.5" />
              {production.daysUntilLaunch > 0 ? `${production.daysUntilLaunch} hr lagi` : 'Target hari ini'}
            </span>
          )}
        </div>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={sortedModules.map(m => 'mod-' + m.id)} strategy={verticalListSortingStrategy}>
          {sortedModules.map(mod => {
            const modLessons = lessons.filter(l => l.module_id === mod.id && !l.parent_lesson_id).sort((a,b) => a.order_index - b.order_index);
            return (
              <SortableModuleItem
                key={mod.id}
                module={mod}
                lessons={modLessons}
                isActive={activeItem.type === 'module' && activeItem.data?.id === mod.id}
                onSelect={() => onSelectFromMenu('module', mod, mod.id)}
                onSelectLesson={(l) => onSelectFromMenu('lesson', l, l.id)}
                onAddLesson={() => onSelectFromMenu('lesson', { course_id: course.id, module_id: mod.id, title: '', content_type: 'text', content: '', is_active: true, order_index: modLessons.length }, 'new')}
                isLessonCompleted={production.isLessonCompleted}
                onToggleLessonCompleted={production.toggleLesson}
                isModuleCompleted={production.isModuleCompleted}
                activeLessonId={activeItem.type === 'lesson' ? activeItem.data?.id : undefined}
              />
            );
          })}
        </SortableContext>
      </DndContext>
      {sortedModules.length === 0 && (
        <div className="text-center p-8 text-sm text-muted-foreground border-2 border-dashed rounded-lg mt-4">
          Belum ada modul.<br/>Buat modul pertama Anda.
        </div>
      )}
    </>
  );

  return (
    <AdminLayout title={`Studio: ${course.title}`}>
      <div className="flex flex-col h-[calc(100vh-80px)] -m-6 bg-muted/20 overflow-hidden">
        {/* Topbar */}
        <div className="h-14 border-b bg-background flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/admin/lms')} className="hidden md:flex"><ChevronLeft className="w-5 h-5" /></Button>
            
            {/* Mobile Nav Trigger */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="md:hidden"><Menu className="w-5 h-5" /></Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[85vw] p-0 flex flex-col">
                <SheetHeader className="p-4 border-b text-left">
                  <SheetTitle className="text-sm font-bold truncate">Kurikulum Kursus</SheetTitle>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto p-4 bg-muted/10">
                  {CurriculumTree}
                </div>
              </SheetContent>
            </Sheet>

            <div>
              <h1 className="font-semibold text-sm leading-none line-clamp-1">{course.title}</h1>
              <p className="text-xs text-muted-foreground mt-1 hidden md:block">LMS Studio Workspace</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setActiveItem({ type: 'course' })} className="hidden sm:flex">Setting</Button>
            <Button variant="default" size="sm" onClick={() => onSelectFromMenu('module', { course_id: course.id, title: '', order_index: modules.length, is_active: true }, 'new')}>
              <Plus className="w-4 h-4 sm:mr-1" /> <span className="hidden sm:inline">Modul Baru</span>
            </Button>
          </div>
        </div>

        <Tabs defaultValue="curriculum" className="flex-1 flex flex-col min-h-0">
          <div className="bg-background px-4 pt-2 border-b overflow-x-auto">
            <TabsList>
              <TabsTrigger value="curriculum">Kurikulum & Materi</TabsTrigger>
              <TabsTrigger value="students">Peserta & Analitik</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="curriculum" className="flex-1 flex flex-col md:flex-row min-h-0 m-0 data-[state=inactive]:hidden">
            {/* Left Pane: Curriculum Tree (Desktop) */}
            <div className="w-[300px] lg:w-[340px] border-r bg-background hidden md:flex flex-col overflow-y-auto p-3 shrink-0">
              {CurriculumTree}
            </div>

            {/* Right Pane: Editor Workspace */}
            <div className="flex-1 bg-background overflow-y-auto relative p-4 md:p-8 pb-32">
              <div className="max-w-5xl mx-auto space-y-6">
                {/* Course Production & Launch Readiness Tracker */}
                <CourseProductionTracker
                  courseTitle={course.title}
                  modules={modules}
                  lessons={lessons}
                  lessonsPercent={production.lessonsPercent}
                  completedLessonsCount={production.completedLessonsCount}
                  totalLessonsPlanned={production.totalLessonsPlanned}
                  completedModulesCount={production.completedModulesCount}
                  totalModules={production.totalModules}
                  daysUntilLaunch={production.daysUntilLaunch}
                  isLaunchOverdue={production.isLaunchOverdue}
                  effectiveLaunchDate={production.effectiveLaunchDate}
                  motivationalMessage={production.motivationalMessage}
                  isLessonCompleted={production.isLessonCompleted}
                  isModuleCompleted={production.isModuleCompleted}
                  onToggleLesson={production.toggleLesson}
                  onSelectLesson={(l) => onSelectFromMenu('lesson', l, l.id)}
                  onUpdateTargetConfig={production.updateTargetConfig}
                />

                {editorData ? (
                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 pb-4 border-b gap-4">
                      <h2 className="text-xl font-bold">
                      {activeItem.type === 'course' ? 'Pengaturan Kursus & Publikasi' : activeItem.type === 'module' ? (editorData.id ? 'Edit Modul' : 'Modul Baru') : (editorData.id ? 'Edit Materi' : 'Materi Baru')}
                    </h2>
                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      {editorData.id && activeItem.type !== 'course' && (
                        <Button variant="ghost" size="sm" className="text-destructive" onClick={handleDelete}><Trash2 className="w-4 h-4 md:mr-1"/> <span className="hidden md:inline">Hapus</span></Button>
                      )}
                      {activeItem.type === 'course' && editorData.id && (
                        <Button variant="outline" size="sm" onClick={() => window.open('/kelas/' + (editorData.slug || editorData.id), '_blank')}>
                          <ExternalLink className="w-4 h-4 mr-1"/> Buka Publik
                        </Button>
                      )}
                      <Button size="sm" onClick={handleSave}><Save className="w-4 h-4 mr-1"/> Simpan</Button>
                    </div>
                  </div>

                  {activeItem.type === 'course' && (
                    <div className="space-y-6">
                      {/* Status Aktif Publikasi Banner */}
                      <div className="flex items-center justify-between p-4 rounded-xl border border-primary/30 bg-primary/5">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 font-bold text-sm text-foreground">
                            <span>Status Publikasi Kursus</span>
                            {editorData.is_active !== false ? (
                              <Badge className="bg-emerald-500 text-white text-[10px]">Tampil di Publik</Badge>
                            ) : (
                              <Badge variant="secondary" className="text-[10px]">Nonaktif (Draft)</Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Aktifkan toggle ini agar kursus langsung muncul di halaman katalog publik (<code>/kelas</code>).
                          </p>
                        </div>
                        <Switch
                          id="course-active-switch"
                          checked={editorData.is_active !== false}
                          onCheckedChange={v => setEditorData({ ...editorData, is_active: v })}
                        />
                      </div>

                      {/* Global Toggle Publikasikan Seluruh Modul */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-border bg-card/60 gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 font-bold text-sm text-foreground">
                            <Layers className="w-4 h-4 text-primary" />
                            <span>Publikasikan Seluruh Modul Kursus</span>
                            {totalModules === 0 ? (
                              <Badge variant="outline" className="text-[10px] text-muted-foreground">Belum ada modul</Badge>
                            ) : allModulesActive ? (
                              <Badge className="bg-emerald-500 text-white text-[10px]">
                                Semua Modul Aktif ({activeModulesCount}/{totalModules})
                              </Badge>
                            ) : someModulesActive ? (
                              <Badge variant="outline" className="text-amber-500 border-amber-500/40 bg-amber-500/10 text-[10px]">
                                Sebagian Aktif ({activeModulesCount}/{totalModules})
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="text-[10px]">
                                Semua Draft (0/{totalModules})
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Aktifkan atau jadikan draft seluruh modul silabus ({totalModules} modul) secara serentak.
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                          <Switch
                            id="global-all-modules-switch"
                            checked={allModulesActive}
                            disabled={totalModules === 0 || batchUpdateModules.isPending}
                            onCheckedChange={handleToggleAllModules}
                          />
                        </div>
                      </div>

                      {/* Judul & Deskripsi */}
                      <div className="space-y-4">
                        <div>
                          <Label>Judul Kursus</Label>
                          <Input
                            value={editorData.title || ''}
                            onChange={e => setEditorData({ ...editorData, title: e.target.value })}
                            placeholder="Contoh: Vibe Coding for Teacher"
                            className="text-base font-semibold"
                          />
                        </div>

                        {/* URL Slug Kelas (Custom Link) */}
                        <div className="p-4 rounded-xl border border-border/80 bg-muted/20 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <Label className="flex items-center gap-1.5 font-medium text-xs text-foreground">
                              <LinkIcon className="w-3.5 h-3.5 text-primary" />
                              <span>URL Slug Kelas (Custom Link Publik)</span>
                            </Label>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs text-primary hover:text-primary/80 gap-1 px-2"
                              onClick={() => {
                                if (editorData.title) {
                                  const genSlug = slugifyCourse(editorData.title);
                                  setEditorData({ ...editorData, slug: genSlug });
                                  toast.info(`Slug dibuat dari judul: ${genSlug}`);
                                } else {
                                  toast.warning('Ketik judul kursus terlebih dahulu');
                                }
                              }}
                            >
                              <Sparkles className="w-3 h-3 text-amber-500" /> Buat dari Judul
                            </Button>
                          </div>

                          <div className="flex items-center rounded-lg border border-input bg-background overflow-hidden focus-within:ring-2 focus-within:ring-primary/30">
                            <span className="bg-muted/60 text-muted-foreground px-3 py-2 text-xs font-mono select-none border-r shrink-0">
                              pakhusnul.id/kelas/
                            </span>
                            <Input
                              value={editorData.slug || ''}
                              onChange={e => {
                                const sanitized = e.target.value
                                  .toLowerCase()
                                  .replace(/[^a-z0-9-]/g, '-')
                                  .replace(/-+/g, '-');
                                setEditorData({ ...editorData, slug: sanitized });
                              }}
                              placeholder="contoh: gemini-canvas-for-teacher"
                              className="border-0 shadow-none focus-visible:ring-0 font-mono text-sm h-9 rounded-none flex-1"
                            />
                            {editorData.slug && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-9 px-3 shrink-0 rounded-none border-l text-muted-foreground hover:text-foreground"
                                onClick={() => {
                                  const fullUrl = `${window.location.origin}/kelas/${editorData.slug}`;
                                  navigator.clipboard.writeText(fullUrl);
                                  toast.success('Link kelas disalin ke clipboard!');
                                }}
                                title="Salin link publik"
                              >
                                <Copy className="w-3.5 h-3.5 mr-1" />
                                <span className="text-xs">Salin Link</span>
                              </Button>
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground">
                            Format slug: huruf kecil, angka, dan tanda hubung (-). Jika dibiarkan kosong, sistem akan otomatis membuatnya saat Anda menyimpan.
                          </p>
                        </div>

                        <div>
                          <Label>Deskripsi Singkat (Muncul di Halaman Detail & Katalog)</Label>
                          <Textarea
                            value={editorData.description || ''}
                            onChange={e => setEditorData({ ...editorData, description: e.target.value })}
                            rows={3}
                            placeholder="Tuliskan gambaran umum kelas ini..."
                          />
                        </div>
                      </div>

                      {/* Grid Durasi & Level */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label>Estimasi Durasi</Label>
                          <Input
                            value={editorData.estimated_duration || ''}
                            onChange={e => setEditorData({ ...editorData, estimated_duration: e.target.value })}
                            placeholder="Contoh: 2.5 Jam (17 Materi)"
                          />
                        </div>
                        <div>
                          <Label>Level / Tingkat</Label>
                          <Input
                            value={editorData.level || ''}
                            onChange={e => setEditorData({ ...editorData, level: e.target.value })}
                            placeholder="Contoh: Pemula / Semua Level"
                          />
                        </div>
                      </div>

                      {/* Grid Kategori & Badge Tag */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label>Kategori Kursus (Filter Tab)</Label>
                          <Input
                            value={editorData.category || ''}
                            onChange={e => setEditorData({ ...editorData, category: e.target.value })}
                            placeholder="Contoh: AI & No-Code, Prompting, Web Dev"
                          />
                        </div>
                        <div>
                          <Label>Badge Tag (Opsional)</Label>
                          <Input
                            value={editorData.badge_tag || ''}
                            onChange={e => setEditorData({ ...editorData, badge_tag: e.target.value })}
                            placeholder="Contoh: Best Seller, Populer, Baru"
                          />
                        </div>
                      </div>

                      {/* Grid Tools & Prasyarat */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label>Tools & Perangkat (Pisahkan dengan koma)</Label>
                          <Input
                            value={(editorData.tools_used || []).join(', ')}
                            onChange={e => setEditorData({ ...editorData, tools_used: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                            placeholder="Contoh: Claude AI, Google Gemini, Vercel"
                          />
                        </div>
                        <div>
                          <Label>Prasyarat Kelas (Pisahkan dengan koma)</Label>
                          <Input
                            value={(editorData.prerequisites || []).join(', ')}
                            onChange={e => setEditorData({ ...editorData, prerequisites: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                            placeholder="Contoh: Internet stabil, Laptop Windows/Mac"
                          />
                        </div>
                      </div>

                      {/* Grid Harga Normal & Promo */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label>Harga Coret / Normal (Rp)</Label>
                          <Input
                            type="number"
                            value={editorData.original_price ?? ''}
                            onChange={e => setEditorData({ ...editorData, original_price: e.target.value ? parseFloat(e.target.value) : null })}
                            placeholder="Contoh: 890000"
                          />
                        </div>
                        <div>
                          <Label>Harga Promo / Jual (Rp) - 0 untuk Gratis</Label>
                          <Input
                            type="number"
                            value={editorData.price ?? ''}
                            onChange={e => setEditorData({ ...editorData, price: e.target.value ? parseFloat(e.target.value) : 0 })}
                            placeholder="0 untuk Gratis"
                          />
                        </div>
                      </div>

                      {/* Pengaturan Countdown Timer Promo */}
                      <div className="p-4 sm:p-5 rounded-xl border border-amber-500/30 bg-amber-500/5 space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2 font-bold text-sm text-foreground">
                              <Flame className="w-4 h-4 text-amber-500" />
                              <span>Countdown Timer Promo (Tampil di Publik)</span>
                              {countdownConfig.is_active ? (
                                <Badge className="bg-amber-500 text-white text-[10px]">Aktif</Badge>
                              ) : (
                                <Badge variant="secondary" className="text-[10px]">Nonaktif</Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Tampilkan penghitung waktu mundur batas promo spesial di halaman detail kelas publik (<code>/kelas/{editorData?.slug || course.id}</code>).
                            </p>
                          </div>
                          <Switch
                            id="countdown-active-switch"
                            checked={countdownConfig.is_active}
                            onCheckedChange={v => setCountdownConfig({ ...countdownConfig, is_active: v })}
                          />
                        </div>

                        {countdownConfig.is_active && (
                          <div className="space-y-4 pt-3 border-t border-amber-500/20 animate-in fade-in-50 duration-200">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <Label className="text-xs font-semibold">Teks / Judul Countdown</Label>
                                <Input
                                  value={countdownConfig.title}
                                  onChange={e => setCountdownConfig({ ...countdownConfig, title: e.target.value })}
                                  placeholder="Contoh: Penawaran Spesial Berakhir Dalam:"
                                  className="text-sm mt-1"
                                />
                              </div>
                              <div>
                                <Label className="text-xs font-semibold">Batas Waktu Berakhir (Target Tanggal & Jam)</Label>
                                <Input
                                  type="datetime-local"
                                  value={countdownConfig.end_date ? countdownConfig.end_date.substring(0, 16) : ''}
                                  onChange={e => setCountdownConfig({ ...countdownConfig, end_date: e.target.value })}
                                  className="text-sm mt-1"
                                />
                              </div>
                            </div>

                            {/* Preset Cepat */}
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <span className="text-[11px] font-medium text-muted-foreground">Preset Cepat:</span>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs px-2.5 rounded-lg border-amber-500/30 hover:bg-amber-500/10"
                                onClick={() => {
                                  const d = new Date();
                                  d.setHours(d.getHours() + 24);
                                  setCountdownConfig({ ...countdownConfig, end_date: d.toISOString().substring(0, 16) });
                                }}
                              >
                                +24 Jam
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs px-2.5 rounded-lg border-amber-500/30 hover:bg-amber-500/10"
                                onClick={() => {
                                  const d = new Date();
                                  d.setDate(d.getDate() + 3);
                                  setCountdownConfig({ ...countdownConfig, end_date: d.toISOString().substring(0, 16) });
                                }}
                              >
                                +3 Hari
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs px-2.5 rounded-lg border-amber-500/30 hover:bg-amber-500/10"
                                onClick={() => {
                                  const d = new Date();
                                  d.setDate(d.getDate() + 7);
                                  setCountdownConfig({ ...countdownConfig, end_date: d.toISOString().substring(0, 16) });
                                }}
                              >
                                +7 Hari
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs px-2.5 rounded-lg border-amber-500/30 hover:bg-amber-500/10"
                                onClick={() => {
                                  const d = new Date();
                                  const endMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 0);
                                  setCountdownConfig({ ...countdownConfig, end_date: endMonth.toISOString().substring(0, 16) });
                                }}
                              >
                                Akhir Bulan Ini
                              </Button>
                            </div>

                            {/* Live Preview Box */}
                            {countdownConfig.end_date && (
                              <div className="pt-2">
                                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-amber-500" /> Preview Tampilan di Publik:
                                </p>
                                <CourseCountdown
                                  endDate={countdownConfig.end_date}
                                  title={countdownConfig.title}
                                  badgeText={countdownConfig.badge_text}
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Video Trailer, Cover, Checkout */}
                      <div className="space-y-4">
                        <div>
                          <Label>URL Video Trailer / Demo (YouTube)</Label>
                          <Input
                            value={editorData.trailer_video_url || ''}
                            onChange={e => setEditorData({ ...editorData, trailer_video_url: e.target.value })}
                            placeholder="https://www.youtube.com/watch?v=..."
                          />
                        </div>
                        <div>
                          <Label>URL Gambar Cover</Label>
                          <Input
                            value={editorData.image_url || ''}
                            onChange={e => setEditorData({ ...editorData, image_url: e.target.value })}
                            placeholder="https://..."
                          />
                        </div>
                        <div>
                          <Label>URL Halaman Checkout / Penjualan</Label>
                          <Input
                            value={editorData.sale_url || ''}
                            onChange={e => setEditorData({ ...editorData, sale_url: e.target.value })}
                            placeholder="Contoh link Lynk.id / Digiproshop"
                          />
                        </div>
                      </div>

                      <div className="pt-4 border-t flex items-center justify-between">
                        <Button variant="outline" onClick={() => navigate('/admin/lms')}>
                          <ChevronLeft className="w-4 h-4 mr-1" /> Kembali ke Daftar Kursus
                        </Button>
                        <Button onClick={handleSave}>
                          <Save className="w-4 h-4 mr-1.5" /> Simpan Pengaturan Kursus
                        </Button>
                      </div>
                    </div>
                  )}

                  {activeItem.type === 'module' && (
                    <div className="space-y-5">
                      <div>
                        <Label>Judul Modul</Label>
                        <Input
                          value={editorData.title || ''}
                          onChange={e => setEditorData({...editorData, title: e.target.value})}
                          placeholder="Contoh: Bab 1 - Pendahuluan"
                          className="text-lg font-medium"
                        />
                      </div>
                      <div>
                        <Label>Deskripsi (Opsional)</Label>
                        <RichTextEditor
                          content={editorData.description || ''}
                          onChange={html => setEditorData({...editorData, description: html})}
                        />
                      </div>

                      <div className="space-y-3 pt-4 border-t">
                        {/* Toggle Modul Sendiri */}
                        <div className="flex items-center justify-between p-3 rounded-lg border border-border/80 bg-card">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2 font-semibold text-sm">
                              <span>Publikasikan Modul (Aktif)</span>
                              {editorData.is_active ? (
                                <Badge className="bg-emerald-500 text-white text-[10px]">Aktif</Badge>
                              ) : (
                                <Badge variant="secondary" className="text-[10px]">Draft</Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Modul ini akan muncul di daftar bab silabus kursus.
                            </p>
                          </div>
                          <Switch
                            id="module-active-switch"
                            checked={editorData.is_active}
                            onCheckedChange={v => setEditorData({...editorData, is_active: v})}
                          />
                        </div>

                        {/* Global Toggle Semua Materi dalam Modul ini */}
                        {editorData.id && (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-lg border border-primary/25 bg-primary/5 gap-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2 font-semibold text-xs text-foreground">
                                <Video className="w-4 h-4 text-primary" />
                                <span>Publikasikan Semua Materi di Modul Ini</span>
                                {totalModLessons === 0 ? (
                                  <span className="text-[10px] text-muted-foreground italic">(Belum ada materi)</span>
                                ) : allModLessonsActive ? (
                                  <Badge className="bg-emerald-500 text-white text-[9px]">
                                    Semua Materi Aktif ({activeModLessonsCount}/{totalModLessons})
                                  </Badge>
                                ) : someModLessonsActive ? (
                                  <Badge variant="outline" className="text-amber-500 border-amber-500/40 bg-amber-500/10 text-[9px]">
                                    Sebagian Aktif ({activeModLessonsCount}/{totalModLessons})
                                  </Badge>
                                ) : (
                                  <Badge variant="secondary" className="text-[9px]">
                                    Semua Draft (0/{totalModLessons})
                                  </Badge>
                                )}
                              </div>
                              <p className="text-[11px] text-muted-foreground">
                                Otomatis aktifkan atau jadikan draft seluruh materi di bab modul ini secara serentak.
                              </p>
                            </div>
                            <Switch
                              id="toggle-all-module-lessons-switch"
                              checked={allModLessonsActive}
                              disabled={totalModLessons === 0 || batchUpdateLessons.isPending}
                              onCheckedChange={handleToggleAllLessonsInModule}
                            />
                          </div>
                        )}

                        {/* Status Kesiapan & Penyelesaian Modul */}
                        {editorData.id && (
                          <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2 font-bold text-sm text-foreground">
                                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                  <span>Status Kesiapan Modul</span>
                                  {production.isModuleCompleted(editorData) ? (
                                    <Badge className="bg-emerald-500 text-white text-[10px]">
                                      Tuntas Selesai ({currentModuleLessons.filter(l => production.isLessonCompleted(l.id)).length}/{totalModLessons} Materi)
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline" className="text-amber-500 border-amber-500/40 bg-amber-500/10 text-[10px]">
                                      Dalam Pengerjaan ({currentModuleLessons.filter(l => production.isLessonCompleted(l.id)).length}/{totalModLessons} Selesai)
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  {totalModLessons > 0 && currentModuleLessons.filter(l => production.isLessonCompleted(l.id)).length === totalModLessons
                                    ? 'Semua materi dalam modul ini telah selesai dibuat! Modul otomatis terhitung 100% tuntas.'
                                    : 'Modul otomatis terhitung tuntas jika semua materi di dalamnya ditandai selesai.'}
                                </p>
                              </div>

                              <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  className="h-8 text-xs gap-1 border-emerald-500/30 hover:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold"
                                  onClick={() => {
                                    const completedCount = currentModuleLessons.filter(l => production.isLessonCompleted(l.id)).length;
                                    const allDone = completedCount === totalModLessons && totalModLessons > 0;
                                    production.batchMarkLessonsInModule(editorData.id, !allDone);
                                  }}
                                  disabled={totalModLessons === 0}
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  {currentModuleLessons.filter(l => production.isLessonCompleted(l.id)).length === totalModLessons && totalModLessons > 0
                                    ? 'Batal Tandai Semua'
                                    : `Tandai Semua (${totalModLessons}) Selesai`}
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {activeItem.type === 'lesson' && (
                    <div className="space-y-5">
                      <div><Label>Judul Materi</Label><Input value={editorData.title || ''} onChange={e => setEditorData({...editorData, title: e.target.value})} placeholder="Judul materi..." className="text-lg font-medium" /></div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div><Label>Tipe Konten</Label>
                          <Select value={editorData.content_type || 'text'} onValueChange={v => setEditorData({...editorData, content_type: v})}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent><SelectItem value="text">Teks / Artikel</SelectItem><SelectItem value="video">Video</SelectItem></SelectContent>
                          </Select>
                        </div>
                        <div><Label>Durasi Estimasi (Menit)</Label><Input type="number" value={editorData.duration_minutes || ''} onChange={e => setEditorData({...editorData, duration_minutes: parseInt(e.target.value) || 0})} placeholder="Misal: 15" /></div>
                      </div>

                      {editorData.content_type === 'video' && (
                        <div><Label>URL Video (YouTube / Vimeo / MP4)</Label><Input value={editorData.video_url || ''} onChange={e => setEditorData({...editorData, video_url: e.target.value})} placeholder="https://youtube.com/..." /></div>
                      )}

                      <div><Label>{editorData.content_type === 'video' ? 'Catatan / Ringkasan Materi' : 'Isi Materi (Artikel)'}</Label>
                        <div className="border rounded-md mt-1 overflow-hidden">
                          <RichTextEditor key={editorData.id || 'new'} content={editorData.content || ''} onChange={html => setEditorData({...editorData, content: html})} />
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-3">
                            {/* Publikasikan Materi Switch */}
                            <div className="flex items-center gap-2">
                              <Switch id="is-active-switch" checked={editorData.is_active} onCheckedChange={v => setEditorData({...editorData, is_active: v})} />
                              <Label htmlFor="is-active-switch" className="cursor-pointer text-sm font-medium">Publikasikan Materi</Label>
                            </div>

                            {/* Tandai Materi Selesai (Checklist Produksi) Switch */}
                            <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-lg">
                              <Switch
                                id="is-completed-switch"
                                checked={editorData.id ? production.isLessonCompleted(editorData.id) : false}
                                onCheckedChange={v => {
                                  if (editorData.id) {
                                    production.toggleLesson(editorData.id, v);
                                    if (v && !editorData.is_active) {
                                      setEditorData({ ...editorData, is_active: true });
                                      toast.info('Materi ditandai selesai & otomatis diaktifkan');
                                    }
                                  } else {
                                    toast.info('Simpan materi terlebih dahulu sebelum menandai selesai');
                                  }
                                }}
                              />
                              <Label htmlFor="is-completed-switch" className="cursor-pointer text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                                Tandai Materi Selesai
                                {editorData.id && production.isLessonCompleted(editorData.id) && (
                                  <Badge className="bg-emerald-500 text-white text-[9px] px-1.5 py-0 font-bold ml-0.5">Selesai</Badge>
                                )}
                              </Label>
                            </div>
                          </div>

                          {/* Gratis Preview Teaser */}
                          <div className="flex items-center gap-2.5 bg-blue-500/10 border border-blue-500/30 px-3 py-1.5 rounded-lg shrink-0">
                            <Switch id="free-preview-switch" checked={editorData.is_free_preview || false} onCheckedChange={v => setEditorData({...editorData, is_free_preview: v})} />
                            <Label htmlFor="free-preview-switch" className="cursor-pointer text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                              Gratis Preview (Teaser Publik Bebas Akses)
                            </Label>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center text-muted-foreground flex-col border-2 border-dashed rounded-xl p-8">
                  <Video className="w-12 h-12 mb-4 opacity-20" />
                  <p className="text-center px-4">Pilih modul atau materi dari panel kurikulum untuk mulai mengedit.</p>
                  <Button variant="outline" className="mt-4 md:hidden" onClick={() => setMobileMenuOpen(true)}>Buka Kurikulum</Button>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

          <TabsContent value="students" className="flex-1 overflow-y-auto m-0 p-4 md:p-6 bg-background data-[state=inactive]:hidden">
            <div className="max-w-5xl mx-auto space-y-6">
              
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="border rounded-xl p-4 shadow-sm bg-card">
                  <p className="text-sm text-muted-foreground mb-1">Total Peserta Akses</p>
                  <p className="text-3xl font-bold">{analyticsData.students.length}</p>
                </div>
                <div className="border rounded-xl p-4 shadow-sm bg-card">
                  <p className="text-sm text-muted-foreground mb-1">Peserta Aktif Belajar</p>
                  <p className="text-3xl font-bold">{analyticsData.activeStudents}</p>
                </div>
                <div className="border rounded-xl p-4 shadow-sm bg-card">
                  <p className="text-sm text-muted-foreground mb-1">Rata-rata Penyelesaian</p>
                  <p className="text-3xl font-bold">{analyticsData.avgPercent}%</p>
                </div>
              </div>

              <div className="border rounded-xl bg-card shadow-sm overflow-hidden">
                <div className="p-4 border-b bg-muted/20 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  <div>
                    <h3 className="font-semibold text-lg">Daftar Progres Peserta</h3>
                    <p className="text-sm text-muted-foreground">Hanya menampilkan peserta yang terdaftar di kelas ini.</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => navigate('/admin/members')}>Ke Manajemen Member Global</Button>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left bg-muted/10 text-muted-foreground">
                        <th className="p-3 font-medium">Peserta</th>
                        <th className="p-3 font-medium">Status Akses</th>
                        <th className="p-3 font-medium">Progres Belajar</th>
                        <th className="p-3 font-medium text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analyticsData.students.length === 0 ? (
                        <tr><td colSpan={4} className="p-8 text-center text-muted-foreground">Belum ada data peserta untuk kursus ini.</td></tr>
                      ) : (
                        analyticsData.students.map(student => (
                          <tr key={student.user_id} className="border-b last:border-0 hover:bg-muted/5">
                            <td className="p-3">
                              <p className="font-medium">{student.full_name || 'Tanpa Nama'}</p>
                              <p className="text-xs text-muted-foreground">{student.email}</p>
                            </td>
                            <td className="p-3">
                              {student.tier === 'vip' || student.tier === 'premium' ? (
                                <Badge variant="secondary" className="bg-amber-100 text-amber-800 border-amber-200">Tier {student.tier.toUpperCase()}</Badge>
                              ) : (
                                <Badge variant="outline">Terdaftar</Badge>
                              )}
                            </td>
                            <td className="p-3 min-w-[200px]">
                              <div className="flex items-center gap-3">
                                <Progress value={student.percent} className="h-2 flex-1" />
                                <span className="text-xs font-medium w-8 text-right">{student.percent}%</span>
                              </div>
                              <p className="text-[10px] text-muted-foreground mt-1">{student.completedCount} / {analyticsData.totalLessons} Materi Selesai</p>
                            </td>
                            <td className="p-3 text-right">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="text-destructive h-8 px-2"
                                onClick={() => handleResetProgress(student)}
                                disabled={student.completedCount === 0 || resetProgress.isPending}
                                title="Reset Progres Belajar"
                              >
                                <RefreshCw className={`w-3 h-3 md:mr-2 ${resetProgress.isPending ? 'animate-spin' : ''}`} />
                                <span className="hidden md:inline">Reset</span>
                              </Button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </TabsContent>
        </Tabs>
      </div>
      {ConfirmDialog}
    </AdminLayout>
  );
}
