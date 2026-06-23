import React, { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import {
  useLmsCourses, useLmsLessons, useLmsModules,
  useLmsCourseMutations, useLmsLessonMutations, useLmsModuleMutations,
  type LmsCourse, type LmsLesson, type LmsModule
} from '@/hooks/useLms';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GraduationCap, Plus, Pencil, Trash2, ChevronDown, ChevronRight, Video, FileText, FolderOpen } from 'lucide-react';
import { RichTextEditor } from '@/components/RichTextEditor';

type LessonDialogState = {
  open: boolean;
  lesson: Partial<LmsLesson> | null;
};

function LessonDialog({ state, setState, onSave }: {
  state: LessonDialogState;
  setState: (s: LessonDialogState) => void;
  onSave: () => void;
}) {
  const { lesson } = state;
  if (!lesson) return null;
  const label = lesson.parent_lesson_id ? 'Submateri' : 'Materi';
  return (
    <Dialog open={state.open} onOpenChange={(o) => { if (!o) setState({ open: false, lesson: null }); }}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{lesson.id ? 'Edit' : 'Tambah'} {label}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Judul</Label>
            <Input value={lesson.title || ''} onChange={e => setState({ ...state, lesson: { ...lesson, title: e.target.value } })} />
          </div>
          <div><Label>Tipe Konten</Label>
            <Select value={lesson.content_type || 'text'} onValueChange={v => setState({ ...state, lesson: { ...lesson, content_type: v } })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="text">Teks</SelectItem><SelectItem value="video">Video</SelectItem></SelectContent>
            </Select>
          </div>
          {lesson.content_type === 'video' && (
            <div><Label>URL Video</Label>
              <Input value={lesson.video_url || ''} onChange={e => setState({ ...state, lesson: { ...lesson, video_url: e.target.value } })} placeholder="https://youtube.com/..." />
            </div>
          )}
          <div>
            <Label>{lesson.content_type === 'video' ? 'Deskripsi / Materi Teks (opsional)' : 'Konten Teks'}</Label>
            <RichTextEditor
              key={lesson.id || 'new'}
              content={lesson.content || ''}
              onChange={(html) => setState({ ...state, lesson: { ...lesson, content: html } })}
            />
          </div>
          <div><Label>Urutan</Label>
            <Input type="number" value={lesson.order_index ?? 0} onChange={e => setState({ ...state, lesson: { ...lesson, order_index: parseInt(e.target.value) || 0 } })} />
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={lesson.is_active !== false} onCheckedChange={v => setState({ ...state, lesson: { ...lesson, is_active: v } })} />
            <Label>Aktif</Label>
          </div>
        </div>
        <DialogFooter><Button onClick={onSave}>Simpan</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---- Materi (with submateri) row ----
function MateriRow({ materi, allLessons, courseId, openLessonDialog }: {
  materi: LmsLesson;
  allLessons: LmsLesson[];
  courseId: string;
  openLessonDialog: (l: Partial<LmsLesson>) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const { remove } = useLmsLessonMutations();
  const subs = allLessons.filter(l => l.parent_lesson_id === materi.id).sort((a, b) => a.order_index - b.order_index);

  return (
    <div className="border rounded-md">
      <div className="flex items-center justify-between gap-2 p-2 bg-muted/30">
        <div className="flex items-center gap-2 min-w-0 cursor-pointer flex-1" onClick={() => setExpanded(e => !e)}>
          {expanded ? <ChevronDown className="w-3 h-3 shrink-0" /> : <ChevronRight className="w-3 h-3 shrink-0" />}
          {materi.content_type === 'video' ? <Video className="w-4 h-4 text-primary shrink-0" /> : <FileText className="w-4 h-4 text-primary shrink-0" />}
          <span className="text-sm font-medium truncate">{materi.title}</span>
          {!materi.is_active && <Badge variant="secondary" className="text-[10px]">Nonaktif</Badge>}
          {subs.length > 0 && <Badge variant="outline" className="text-[10px]">{subs.length} sub</Badge>}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openLessonDialog(materi)}><Pencil className="w-3 h-3" /></Button>
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7 text-destructive"><Trash2 className="w-3 h-3" /></Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader><AlertDialogTitle>Hapus materi?</AlertDialogTitle><AlertDialogDescription>"{materi.title}" dan semua submaterinya akan dihapus.</AlertDialogDescription></AlertDialogHeader>
              <AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction onClick={() => remove.mutate(materi.id)}>Hapus</AlertDialogAction></AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
      {expanded && (
        <div className="pl-6 pr-2 py-2 space-y-1 border-l-2 border-muted ml-2">
          {subs.map(s => (
            <div key={s.id} className="flex items-center justify-between gap-2 p-2 rounded bg-background">
              <div className="flex items-center gap-2 min-w-0">
                {s.content_type === 'video' ? <Video className="w-3 h-3 text-primary shrink-0" /> : <FileText className="w-3 h-3 text-primary shrink-0" />}
                <span className="text-sm truncate">{s.title}</span>
                {!s.is_active && <Badge variant="secondary" className="text-[10px]">Nonaktif</Badge>}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => openLessonDialog(s)}><Pencil className="w-3 h-3" /></Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-6 w-6 text-destructive"><Trash2 className="w-3 h-3" /></Button></AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader><AlertDialogTitle>Hapus submateri?</AlertDialogTitle></AlertDialogHeader>
                    <AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction onClick={() => remove.mutate(s.id)}>Hapus</AlertDialogAction></AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => openLessonDialog({
            course_id: courseId,
            module_id: materi.module_id,
            parent_lesson_id: materi.id,
            title: '', content_type: 'text', content: '', video_url: '',
            order_index: subs.length, is_active: true,
          })}>
            <Plus className="w-3 h-3 mr-1" /> Tambah Submateri
          </Button>
        </div>
      )}
    </div>
  );
}

// ---- Module row ----
function ModuleRow({ module: mod, courseId, openLessonDialog, openModuleDialog }: {
  module: LmsModule;
  courseId: string;
  openLessonDialog: (l: Partial<LmsLesson>) => void;
  openModuleDialog: (m: Partial<LmsModule>) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const { data: lessons } = useLmsLessons(courseId);
  const { remove: removeModule } = useLmsModuleMutations();

  const materi = (lessons || [])
    .filter(l => l.module_id === mod.id && !l.parent_lesson_id)
    .sort((a, b) => a.order_index - b.order_index);

  return (
    <div className="border rounded-lg p-3 bg-muted/10">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 cursor-pointer min-w-0 flex-1" onClick={() => setExpanded(e => !e)}>
          {expanded ? <ChevronDown className="w-4 h-4 shrink-0" /> : <ChevronRight className="w-4 h-4 shrink-0" />}
          <FolderOpen className="w-4 h-4 text-primary shrink-0" />
          <span className="font-semibold truncate">{mod.title}</span>
          {!mod.is_active && <Badge variant="secondary">Nonaktif</Badge>}
          <Badge variant="outline" className="text-[10px]">{materi.length} materi</Badge>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openModuleDialog(mod)}><Pencil className="w-3 h-3" /></Button>
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7 text-destructive"><Trash2 className="w-3 h-3" /></Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader><AlertDialogTitle>Hapus modul?</AlertDialogTitle><AlertDialogDescription>Modul "{mod.title}" dan semua materi/submaterinya akan dihapus permanen.</AlertDialogDescription></AlertDialogHeader>
              <AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction onClick={() => removeModule.mutate(mod.id)}>Hapus</AlertDialogAction></AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
      {expanded && (
        <div className="mt-3 space-y-2 pl-2">
          {materi.map(m => (
            <MateriRow key={m.id} materi={m} allLessons={lessons || []} courseId={courseId} openLessonDialog={openLessonDialog} />
          ))}
          <Button variant="outline" size="sm" onClick={() => openLessonDialog({
            course_id: courseId,
            module_id: mod.id,
            parent_lesson_id: null,
            title: '', content_type: 'text', content: '', video_url: '',
            order_index: materi.length, is_active: true,
          })}>
            <Plus className="w-3 h-3 mr-1" /> Tambah Materi
          </Button>
        </div>
      )}
    </div>
  );
}

// ---- Course modules section ----
function CourseModules({ courseId }: { courseId: string }) {
  const { data: modules, isLoading } = useLmsModules(courseId);
  const moduleMut = useLmsModuleMutations();
  const lessonMut = useLmsLessonMutations();

  const [moduleDialog, setModuleDialog] = useState<{ open: boolean; module: Partial<LmsModule> | null }>({ open: false, module: null });
  const [lessonDialog, setLessonDialog] = useState<LessonDialogState>({ open: false, lesson: null });

  const openNewModule = () => setModuleDialog({
    open: true,
    module: { course_id: courseId, title: '', description: '', order_index: modules?.length || 0, is_active: true }
  });
  const openEditModule = (m: Partial<LmsModule>) => setModuleDialog({ open: true, module: { ...m } });

  const saveModule = () => {
    if (!moduleDialog.module?.title) return;
    if (moduleDialog.module.id) moduleMut.update.mutate(moduleDialog.module as any);
    else moduleMut.create.mutate(moduleDialog.module);
    setModuleDialog({ open: false, module: null });
  };

  const openLessonDialog = (l: Partial<LmsLesson>) => setLessonDialog({ open: true, lesson: l });

  const saveLesson = () => {
    if (!lessonDialog.lesson?.title) return;
    if (lessonDialog.lesson.id) lessonMut.update.mutate(lessonDialog.lesson as any);
    else lessonMut.create.mutate(lessonDialog.lesson);
    setLessonDialog({ open: false, lesson: null });
  };

  if (isLoading) return <Skeleton className="h-12 w-full" />;

  return (
    <div className="pl-4 border-l-2 border-muted space-y-3 mt-3">
      {(modules || []).map(m => (
        <ModuleRow key={m.id} module={m} courseId={courseId} openLessonDialog={openLessonDialog} openModuleDialog={openEditModule} />
      ))}
      <Button variant="outline" size="sm" onClick={openNewModule}>
        <Plus className="w-3 h-3 mr-1" /> Tambah Modul
      </Button>

      {/* Module dialog */}
      <Dialog open={moduleDialog.open} onOpenChange={(o) => { if (!o) setModuleDialog({ open: false, module: null }); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>{moduleDialog.module?.id ? 'Edit' : 'Tambah'} Modul</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Judul</Label>
              <Input value={moduleDialog.module?.title || ''} onChange={e => setModuleDialog(p => ({ ...p, module: { ...p.module!, title: e.target.value } }))} />
            </div>
            <div><Label>Deskripsi (opsional)</Label>
              <Textarea value={moduleDialog.module?.description || ''} onChange={e => setModuleDialog(p => ({ ...p, module: { ...p.module!, description: e.target.value } }))} />
            </div>
            <div><Label>Urutan</Label>
              <Input type="number" value={moduleDialog.module?.order_index ?? 0} onChange={e => setModuleDialog(p => ({ ...p, module: { ...p.module!, order_index: parseInt(e.target.value) || 0 } }))} />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={moduleDialog.module?.is_active !== false} onCheckedChange={v => setModuleDialog(p => ({ ...p, module: { ...p.module!, is_active: v } }))} />
              <Label>Aktif</Label>
            </div>
          </div>
          <DialogFooter><Button onClick={saveModule}>Simpan</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <LessonDialog state={lessonDialog} setState={setLessonDialog} onSave={saveLesson} />
    </div>
  );
}

// ---- Main page ----
const AdminLmsCourses = () => {
  const { data: courses, isLoading } = useLmsCourses();
  const { create, update, remove } = useLmsCourseMutations();
  const [dialog, setDialog] = useState<{ open: boolean; course: Partial<LmsCourse> | null }>({ open: false, course: null });
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggleExpand = (id: string) => setExpanded(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const openNew = () => setDialog({ open: true, course: { title: '', description: '', image_url: '', sale_url: '', order_index: (courses?.length || 0) } });
  const openEdit = (c: LmsCourse) => setDialog({ open: true, course: { ...c } });

  const save = () => {
    if (!dialog.course?.title) return;
    if (dialog.course.id) {
      update.mutate(dialog.course as any);
    } else {
      create.mutate(dialog.course);
    }
    setDialog({ open: false, course: null });
  };

  return (
    <AdminLayout title="LMS / Kursus">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GraduationCap className="w-6 h-6" />
            <h1 className="text-2xl font-bold">LMS / Kursus</h1>
            {courses && <Badge variant="secondary">{courses.length} kursus</Badge>}
          </div>
          <Button onClick={openNew}><Plus className="w-4 h-4 mr-1" /> Tambah Kursus</Button>
        </div>

        {isLoading ? (
          <div className="space-y-2">{[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}</div>
        ) : courses && courses.length > 0 ? (
          <div className="space-y-3">
            {courses.map(c => (
              <div key={c.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 cursor-pointer min-w-0" onClick={() => toggleExpand(c.id)}>
                    {expanded.has(c.id) ? <ChevronDown className="w-4 h-4 shrink-0" /> : <ChevronRight className="w-4 h-4 shrink-0" />}
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{c.title}</p>
                      {c.description && <p className="text-xs text-muted-foreground truncate">{c.description}</p>}
                    </div>
                    {!c.is_active && <Badge variant="secondary">Nonaktif</Badge>}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(c)}><Pencil className="w-4 h-4" /></Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="w-4 h-4" /></Button></AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader><AlertDialogTitle>Hapus kursus?</AlertDialogTitle><AlertDialogDescription>Kursus "{c.title}" beserta semua modul, materi, dan submaterinya akan dihapus permanen.</AlertDialogDescription></AlertDialogHeader>
                        <AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction onClick={() => remove.mutate(c.id)}>Hapus</AlertDialogAction></AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
                {expanded.has(c.id) && <CourseModules courseId={c.id} />}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center py-12 text-muted-foreground">Belum ada kursus. Klik "Tambah Kursus" untuk mulai.</p>
        )}
      </div>

      {/* Course Dialog */}
      <Dialog open={dialog.open} onOpenChange={(o) => { if (!o) setDialog({ open: false, course: null }); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>{dialog.course?.id ? 'Edit' : 'Tambah'} Kursus</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Judul</Label><Input value={dialog.course?.title || ''} onChange={e => setDialog(p => ({ ...p, course: { ...p.course!, title: e.target.value } }))} /></div>
            <div><Label>Deskripsi</Label><Textarea value={dialog.course?.description || ''} onChange={e => setDialog(p => ({ ...p, course: { ...p.course!, description: e.target.value } }))} /></div>
            <div><Label>URL Gambar / Cover (opsional)</Label><Input value={dialog.course?.image_url || ''} onChange={e => setDialog(p => ({ ...p, course: { ...p.course!, image_url: e.target.value } }))} placeholder="https://..." /></div>
            <div><Label>URL Penjualan / Upgrade (untuk member yang belum punya akses)</Label><Input value={dialog.course?.sale_url || ''} onChange={e => setDialog(p => ({ ...p, course: { ...p.course!, sale_url: e.target.value } }))} placeholder="https://..." /></div>

            <div><Label>Urutan</Label><Input type="number" value={dialog.course?.order_index ?? 0} onChange={e => setDialog(p => ({ ...p, course: { ...p.course!, order_index: parseInt(e.target.value) || 0 } }))} /></div>
            <div className="flex items-center gap-2"><Switch checked={dialog.course?.is_active !== false} onCheckedChange={v => setDialog(p => ({ ...p, course: { ...p.course!, is_active: v } }))} /><Label>Aktif</Label></div>
          </div>
          <DialogFooter><Button onClick={save}>Simpan</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminLmsCourses;
