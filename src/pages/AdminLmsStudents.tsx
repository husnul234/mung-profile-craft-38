import React, { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { GraduationCap, Shield, ShieldOff, KeyRound, Eye, EyeOff, Plus, Pencil, Trash2, BookOpen } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

interface LmsStudent {
  id: string;
  user_id: string;
  full_name: string;
  whatsapp: string | null;
  is_approved: boolean;
  created_at: string;
  email: string;
}

const callEdgeFunction = async (method: string, body?: any) => {
  const { data: { session } } = await supabase.auth.getSession();
  const res = await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-manage-members`,
    {
      method,
      headers: {
        Authorization: `Bearer ${session?.access_token}`,
        'Content-Type': 'application/json',
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    }
  );
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
};

const AdminLmsStudents = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [resetDialog, setResetDialog] = useState<{ open: boolean; student: LmsStudent | null; loading: boolean }>({ open: false, student: null, loading: false });
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [createDialog, setCreateDialog] = useState(false);
  const [createForm, setCreateForm] = useState({ email: '', password: '', full_name: '', whatsapp: '' });
  const [createLoading, setCreateLoading] = useState(false);

  const [editDialog, setEditDialog] = useState<{ open: boolean; student: LmsStudent | null }>({ open: false, student: null });
  const [editForm, setEditForm] = useState({ full_name: '', whatsapp: '' });

  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);

  const [enrollDialog, setEnrollDialog] = useState<{ open: boolean; student: LmsStudent | null }>({ open: false, student: null });
  const [enrollSelected, setEnrollSelected] = useState<Set<string>>(new Set());
  const [enrollSaving, setEnrollSaving] = useState(false);

  const { data: allCourses } = useQuery({
    queryKey: ['admin-all-lms-courses'],
    queryFn: async () => {
      const { data, error } = await supabase.from('lms_courses').select('id, title, is_active').order('order_index');
      if (error) throw error;
      return data as { id: string; title: string; is_active: boolean }[];
    },
  });

  const { data: allEnrollments } = useQuery({
    queryKey: ['admin-lms-enrollments'],
    queryFn: async () => {
      const { data, error } = await supabase.from('lms_enrollments').select('student_id, course_id');
      if (error) throw error;
      return data as { student_id: string; course_id: string }[];
    },
  });

  const openEnrollDialog = (s: LmsStudent) => {
    const existing = new Set((allEnrollments ?? []).filter(e => e.student_id === s.id).map(e => e.course_id));
    setEnrollSelected(existing);
    setEnrollDialog({ open: true, student: s });
  };

  const toggleEnroll = (courseId: string) => {
    setEnrollSelected(prev => {
      const next = new Set(prev);
      if (next.has(courseId)) next.delete(courseId); else next.add(courseId);
      return next;
    });
  };

  const submitEnrollments = async () => {
    if (!enrollDialog.student) return;
    setEnrollSaving(true);
    try {
      const studentId = enrollDialog.student.id;
      const current = new Set((allEnrollments ?? []).filter(e => e.student_id === studentId).map(e => e.course_id));
      const toAdd = [...enrollSelected].filter(c => !current.has(c));
      const toRemove = [...current].filter(c => !enrollSelected.has(c));
      if (toAdd.length) {
        const { error } = await supabase.from('lms_enrollments').insert(toAdd.map(course_id => ({ student_id: studentId, course_id })));
        if (error) throw error;
      }
      if (toRemove.length) {
        const { error } = await supabase.from('lms_enrollments').delete().eq('student_id', studentId).in('course_id', toRemove);
        if (error) throw error;
      }
      toast({ title: 'Akses kursus diperbarui' });
      queryClient.invalidateQueries({ queryKey: ['admin-lms-enrollments'] });
      setEnrollDialog({ open: false, student: null });
    } catch (e: any) {
      toast({ title: 'Gagal', description: e.message, variant: 'destructive' });
    } finally {
      setEnrollSaving(false);
    }
  };

  const courseCountFor = (studentId: string) =>
    (allEnrollments ?? []).filter(e => e.student_id === studentId).length;

  const { data: students, isLoading } = useQuery({
    queryKey: ['admin-lms-students'],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-manage-members?type=lms`,
        {
          headers: {
            Authorization: `Bearer ${session?.access_token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json() as Promise<LmsStudent[]>;
    },
  });

  const updateStudent = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Record<string, any> }) => {
      const { error } = await supabase.from('lms_students').update(updates as any).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-lms-students'] }); toast({ title: 'Siswa berhasil diupdate' }); },
    onError: (e: Error) => { toast({ title: 'Gagal update', description: e.message, variant: 'destructive' }); },
  });

  const handleResetPassword = (student: LmsStudent) => { setResetDialog({ open: true, student, loading: false }); setNewPassword(''); setShowPassword(false); };
  const submitResetPassword = async () => {
    if (!resetDialog.student || newPassword.length < 6) return;
    setResetDialog(p => ({ ...p, loading: true }));
    try {
      await callEdgeFunction('POST', { action: 'reset-password', user_id: resetDialog.student.user_id, new_password: newPassword });
      toast({ title: 'Password berhasil direset!' });
      setResetDialog({ open: false, student: null, loading: false });
      setNewPassword('');
    } catch (err: any) {
      toast({ title: 'Gagal', description: err.message, variant: 'destructive' });
      setResetDialog(p => ({ ...p, loading: false }));
    }
  };

  const submitCreateStudent = async () => {
    if (!createForm.email || !createForm.password || !createForm.full_name) return;
    setCreateLoading(true);
    try {
      await callEdgeFunction('POST', { action: 'create-lms-student', ...createForm });
      toast({ title: 'Siswa LMS berhasil ditambahkan!' });
      queryClient.invalidateQueries({ queryKey: ['admin-lms-students'] });
      setCreateDialog(false);
      setCreateForm({ email: '', password: '', full_name: '', whatsapp: '' });
    } catch (err: any) {
      toast({ title: 'Gagal', description: err.message, variant: 'destructive' });
    } finally {
      setCreateLoading(false);
    }
  };

  const openEditDialog = (s: LmsStudent) => { setEditDialog({ open: true, student: s }); setEditForm({ full_name: s.full_name, whatsapp: s.whatsapp || '' }); };
  const submitEditStudent = () => {
    if (!editDialog.student) return;
    updateStudent.mutate({ id: editDialog.student.id, updates: { full_name: editForm.full_name, whatsapp: editForm.whatsapp || null } });
    setEditDialog({ open: false, student: null });
  };

  const handleDeleteStudent = async (student: LmsStudent) => {
    setDeleteLoading(student.user_id);
    try {
      await callEdgeFunction('POST', { action: 'delete-lms-student', user_id: student.user_id });
      toast({ title: 'Siswa berhasil dihapus' });
      queryClient.invalidateQueries({ queryKey: ['admin-lms-students'] });
    } catch (err: any) {
      toast({ title: 'Gagal', description: err.message, variant: 'destructive' });
    } finally {
      setDeleteLoading(null);
    }
  };

  return (
    <AdminLayout title="Kelola Siswa LMS">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GraduationCap className="w-6 h-6" />
            <h1 className="text-2xl font-bold">Siswa LMS</h1>
            {students && <Badge variant="secondary">{students.length} siswa</Badge>}
          </div>
          <Button onClick={() => setCreateDialog(true)}><Plus className="w-4 h-4 mr-1" /> Tambah Siswa</Button>
        </div>

        {isLoading ? (
          <div className="space-y-2">{[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
        ) : students && students.length > 0 ? (
          <div className="space-y-3">
            {students.map(student => (
              <div key={student.id} className="border rounded-lg p-3 space-y-3">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{student.full_name}</p>
                    <p className="text-xs text-muted-foreground truncate">{student.email || '-'}</p>
                    <p className="text-sm text-muted-foreground">{student.whatsapp || '-'}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button variant="ghost" size="sm" className="h-8" onClick={() => updateStudent.mutate({ id: student.id, updates: { is_approved: !student.is_approved } })}>
                      {student.is_approved ? <><Shield className="w-4 h-4 mr-1 text-primary" /> Aktif</> : <><ShieldOff className="w-4 h-4 mr-1 text-destructive" /> Diblokir</>}
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8" onClick={() => openEditDialog(student)}><Pencil className="w-4 h-4 mr-1" /> Edit</Button>
                    <Button variant="outline" size="sm" className="h-8" onClick={() => openEnrollDialog(student)}>
                      <BookOpen className="w-4 h-4 mr-1" /> Akses Kursus ({courseCountFor(student.id)})
                    </Button>
                    <Button variant="outline" size="sm" className="h-8" onClick={() => handleResetPassword(student)}><KeyRound className="w-4 h-4 mr-1" /> Reset Password</Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild><Button variant="ghost" size="sm" className="h-8 text-destructive"><Trash2 className="w-4 h-4 mr-1" /> Hapus</Button></AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader><AlertDialogTitle>Hapus siswa?</AlertDialogTitle><AlertDialogDescription>Siswa "{student.full_name}" ({student.email}) akan dihapus dari LMS.</AlertDialogDescription></AlertDialogHeader>
                        <AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction onClick={() => handleDeleteStudent(student)}>Hapus</AlertDialogAction></AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                    <span className="hidden md:inline text-xs text-muted-foreground">{new Date(student.created_at).toLocaleDateString('id-ID')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center py-12 text-muted-foreground">Belum ada siswa LMS terdaftar</p>
        )}
      </div>

      {/* Reset Password Dialog */}
      <Dialog open={resetDialog.open} onOpenChange={(open) => { if (!open) { setResetDialog(p => ({ ...p, open: false })); setNewPassword(''); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset Password</DialogTitle>
            <DialogDescription>{resetDialog.student ? `Reset password untuk: ${resetDialog.student.full_name} (${resetDialog.student.email})` : ''}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label>Password Baru</Label>
            <div className="relative">
              <Input type={showPassword ? 'text' : 'password'} value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Min. 6 karakter" className="pr-10" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => { setResetDialog(p => ({ ...p, open: false })); setNewPassword(''); }}>Batal</Button>
            <Button variant="destructive" disabled={newPassword.length < 6 || resetDialog.loading} onClick={submitResetPassword}>{resetDialog.loading ? 'Menyimpan...' : 'Reset Password'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Student Dialog */}
      <Dialog open={createDialog} onOpenChange={setCreateDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Tambah Siswa LMS</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Email *</Label><Input type="email" value={createForm.email} onChange={e => setCreateForm(p => ({ ...p, email: e.target.value }))} /></div>
            <div><Label>Password *</Label><Input type="password" value={createForm.password} onChange={e => setCreateForm(p => ({ ...p, password: e.target.value }))} placeholder="Min. 6 karakter" /></div>
            <div><Label>Nama Lengkap *</Label><Input value={createForm.full_name} onChange={e => setCreateForm(p => ({ ...p, full_name: e.target.value }))} /></div>
            <div><Label>WhatsApp</Label><Input value={createForm.whatsapp} onChange={e => setCreateForm(p => ({ ...p, whatsapp: e.target.value }))} placeholder="08xxxxxxxxxx" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialog(false)}>Batal</Button>
            <Button disabled={!createForm.email || !createForm.full_name || createForm.password.length < 6 || createLoading} onClick={submitCreateStudent}>{createLoading ? 'Menyimpan...' : 'Tambah Siswa'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Student Dialog */}
      <Dialog open={editDialog.open} onOpenChange={o => { if (!o) setEditDialog({ open: false, student: null }); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Profil Siswa</DialogTitle><DialogDescription>{editDialog.student?.email}</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <div><Label>Nama Lengkap</Label><Input value={editForm.full_name} onChange={e => setEditForm(p => ({ ...p, full_name: e.target.value }))} /></div>
            <div><Label>WhatsApp</Label><Input value={editForm.whatsapp} onChange={e => setEditForm(p => ({ ...p, whatsapp: e.target.value }))} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialog({ open: false, student: null })}>Batal</Button>
            <Button onClick={submitEditStudent} disabled={!editForm.full_name}>Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Enroll Courses Dialog */}
      <Dialog open={enrollDialog.open} onOpenChange={o => { if (!o) setEnrollDialog({ open: false, student: null }); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Atur Akses Kursus</DialogTitle>
            <DialogDescription>
              Pilih kursus yang boleh diakses oleh <strong>{enrollDialog.student?.full_name}</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 max-h-[50vh] overflow-y-auto">
            {(allCourses ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">Belum ada kursus. Tambahkan dulu di menu LMS / Kursus.</p>
            ) : (
              (allCourses ?? []).map(c => (
                <label key={c.id} className="flex items-center gap-3 border rounded-md p-2 cursor-pointer hover:bg-muted/40">
                  <Checkbox checked={enrollSelected.has(c.id)} onCheckedChange={() => toggleEnroll(c.id)} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{c.title}</p>
                    {!c.is_active && <p className="text-xs text-muted-foreground">(nonaktif)</p>}
                  </div>
                </label>
              ))
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEnrollDialog({ open: false, student: null })}>Batal</Button>
            <Button onClick={submitEnrollments} disabled={enrollSaving}>{enrollSaving ? 'Menyimpan...' : 'Simpan'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminLmsStudents;
