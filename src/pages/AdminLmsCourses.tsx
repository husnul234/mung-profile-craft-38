import React, { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useLmsCourses, useLmsLessons, useLmsCourseMutations, useLmsLessonMutations, type LmsCourse, type LmsLesson } from '@/hooks/useLms';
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
import { GraduationCap, Plus, Pencil, Trash2, ChevronDown, ChevronRight, Video, FileText } from 'lucide-react';
import { RichTextEditor } from '@/components/RichTextEditor';

// ---- Lesson inline component ----
function CourseLessons({ courseId }: { courseId: string }) {
  const { data: lessons, isLoading } = useLmsLessons(courseId);
  const { create, update, remove } = useLmsLessonMutations();
  const [dialog, setDialog] = useState<{ open: boolean; lesson: Partial<LmsLesson> | null }>({ open: false, lesson: null });

  const openNew = () => setDialog({ open: true, lesson: { course_id: courseId, title: '', content_type: 'text', content: '', video_url: '', order_index: (lessons?.length || 0) } });
  const openEdit = (l: LmsLesson) => setDialog({ open: true, lesson: { ...l } });

  const save = () => {
    if (!dialog.lesson?.title) return;
    if (dialog.lesson.id) {
      update.mutate(dialog.lesson as any);
    } else {
      create.mutate(dialog.lesson);
    }
    setDialog({ open: false, lesson: null });
  };

  if (isLoading) return <Skeleton className="h-8 w-full" />;

  return (
    <div className="pl-4 border-l-2 border-muted space-y-2 mt-2">
      {lessons?.map(l => (
        <div key={l.id} className="flex items-center justify-between gap-2 p-2 rounded bg-muted/30">
          <div className="flex items-center gap-2 min-w-0">
            {l.content_type === 'video' ? <Video className="w-4 h-4 text-primary shrink-0" /> : <FileText className="w-4 h-4 text-primary shrink-0" />}
            <span className="text-sm truncate">{l.title}</span>
            {!l.is_active && <Badge variant="secondary" className="text-[10px]">Nonaktif</Badge>}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(l)}><Pencil className="w-3 h-3" /></Button>
            <AlertDialog>
              <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7 text-destructive"><Trash2 className="w-3 h-3" /></Button></AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader><AlertDialogTitle>Hapus pelajaran?</AlertDialogTitle><AlertDialogDescription>Pelajaran "{l.title}" akan dihapus permanen.</AlertDialogDescription></AlertDialogHeader>
                <AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction onClick={() => remove.mutate(l.id)}>Hapus</AlertDialogAction></AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={openNew}><Plus className="w-3 h-3 mr-1" /> Tambah Pelajaran</Button>

      <Dialog open={dialog.open} onOpenChange={(o) => { if (!o) setDialog({ open: false, lesson: null }); }}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{dialog.lesson?.id ? 'Edit' : 'Tambah'} Pelajaran</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Judul</Label><Input value={dialog.lesson?.title || ''} onChange={e => setDialog(p => ({ ...p, lesson: { ...p.lesson!, title: e.target.value } }))} /></div>
            <div><Label>Tipe Konten</Label>
              <Select value={dialog.lesson?.content_type || 'text'} onValueChange={v => setDialog(p => ({ ...p, lesson: { ...p.lesson!, content_type: v } }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="text">Teks</SelectItem><SelectItem value="video">Video</SelectItem></SelectContent>
              </Select>
            </div>
            {dialog.lesson?.content_type === 'video' && (
              <div><Label>URL Video</Label><Input value={dialog.lesson?.video_url || ''} onChange={e => setDialog(p => ({ ...p, lesson: { ...p.lesson!, video_url: e.target.value } }))} placeholder="https://youtube.com/..." /></div>
            )}
            {/* Rich text editor — shown for BOTH text and video types */}
            <div>
              <Label>{dialog.lesson?.content_type === 'video' ? 'Deskripsi / Materi Teks (opsional)' : 'Konten Teks'}</Label>
              <RichTextEditor
                key={dialog.lesson?.id || 'new'}
                content={dialog.lesson?.content || ''}
                onChange={(html) => setDialog(p => ({ ...p, lesson: { ...p.lesson!, content: html } }))}
              />
            </div>
            <div><Label>Urutan</Label><Input type="number" value={dialog.lesson?.order_index ?? 0} onChange={e => setDialog(p => ({ ...p, lesson: { ...p.lesson!, order_index: parseInt(e.target.value) || 0 } }))} /></div>
            <div className="flex items-center gap-2"><Switch checked={dialog.lesson?.is_active !== false} onCheckedChange={v => setDialog(p => ({ ...p, lesson: { ...p.lesson!, is_active: v } }))} /><Label>Aktif</Label></div>
          </div>
          <DialogFooter><Button onClick={save}>Simpan</Button></DialogFooter>
        </DialogContent>
      </Dialog>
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
  const openNew = () => setDialog({ open: true, course: { title: '', description: '', image_url: '', order_index: (courses?.length || 0) } });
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
                        <AlertDialogHeader><AlertDialogTitle>Hapus kursus?</AlertDialogTitle><AlertDialogDescription>Kursus "{c.title}" dan semua pelajarannya akan dihapus permanen.</AlertDialogDescription></AlertDialogHeader>
                        <AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction onClick={() => remove.mutate(c.id)}>Hapus</AlertDialogAction></AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
                {expanded.has(c.id) && <CourseLessons courseId={c.id} />}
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
            <div><Label>URL Gambar (opsional)</Label><Input value={dialog.course?.image_url || ''} onChange={e => setDialog(p => ({ ...p, course: { ...p.course!, image_url: e.target.value } }))} /></div>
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
