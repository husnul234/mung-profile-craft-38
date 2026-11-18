import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/components/admin/AdminLayout';
import {
  useLmsCourses,
  useLmsCourseMutations,
  slugifyCourse,
  DEFAULT_COURSE_KEY_POINTS,
  DEFAULT_COURSE_TARGET_AUDIENCE,
  DEFAULT_COURSE_TOOLS,
  DEFAULT_COURSE_PREREQUISITES,
  type LmsCourse
} from '@/hooks/useLms';
import { CourseArrayFieldEditor } from '@/components/lms/CourseArrayFieldEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { GraduationCap, Plus, Pencil, Trash2, LayoutDashboard, ExternalLink, Copy, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

const AdminLmsCourses = () => {
  const navigate = useNavigate();
  const { data: courses, isLoading } = useLmsCourses();
  const { create, update, remove } = useLmsCourseMutations();
  const [dialog, setDialog] = useState<{ open: boolean; course: Partial<LmsCourse> | null }>({ open: false, course: null });

  const openNew = () => setDialog({ open: true, course: { title: '', slug: '', description: '', image_url: '', sale_url: '', order_index: (courses?.length || 0) } });
  const openEdit = (c: LmsCourse) => setDialog({ open: true, course: { ...c } });

  const save = () => {
    if (!dialog.course?.title) return;
    const payload = {
      ...dialog.course,
      key_points: Array.isArray(dialog.course.key_points)
        ? dialog.course.key_points.map((s: string) => (typeof s === 'string' ? s.trim() : s)).filter(Boolean)
        : [],
      target_audience: Array.isArray(dialog.course.target_audience)
        ? dialog.course.target_audience.map((s: string) => (typeof s === 'string' ? s.trim() : s)).filter(Boolean)
        : [],
      tools_used: Array.isArray(dialog.course.tools_used)
        ? dialog.course.tools_used.map((s: string) => (typeof s === 'string' ? s.trim() : s)).filter(Boolean)
        : [],
      prerequisites: Array.isArray(dialog.course.prerequisites)
        ? dialog.course.prerequisites.map((s: string) => (typeof s === 'string' ? s.trim() : s)).filter(Boolean)
        : [],
    };
    if (dialog.course.id) {
      update.mutate(payload as any);
    } else {
      create.mutate(payload);
    }
    setDialog({ open: false, course: null });
  };

  return (
    <AdminLayout title="LMS / Kursus">
      <div className="space-y-4 sm:space-y-6 max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
            <h1 className="text-xl sm:text-2xl font-bold">LMS / Kursus</h1>
            {courses && <Badge variant="secondary">{courses.length} kursus</Badge>}
          </div>
          <Button onClick={openNew} size="sm" className="w-full sm:w-auto h-9">
            <Plus className="w-4 h-4 mr-1" /> Tambah Kursus Baru
          </Button>
        </div>

        <div className="bg-muted/30 p-4 rounded-lg border text-sm text-muted-foreground">
          Pilih <b>"Buka Studio"</b> untuk mengatur kurikulum (Modul & Materi), melakukan urut-ulang (Drag & Drop), serta melihat tab Peserta.
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 gap-4">{[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full" />)}</div>
        ) : courses && courses.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-4">
            {courses.map(c => (
              <div key={c.id} className="border rounded-xl p-5 bg-background shadow-sm flex flex-col hover:border-primary/50 transition-colors">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-lg truncate">{c.title}</h3>
                      {!c.is_active && <Badge variant="secondary" className="text-[10px]">Nonaktif</Badge>}
                    </div>
                    {/* Slug link & copy */}
                    <div className="flex items-center gap-1.5 mb-2 text-xs font-mono text-muted-foreground min-w-0">
                      <span className="text-primary hover:underline cursor-pointer truncate max-w-full sm:max-w-[280px]" onClick={() => window.open('/kelas/' + (c.slug || c.id), '_blank')}>
                        /kelas/{c.slug || c.id}
                      </span>
                      {c.slug && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard.writeText(`${window.location.origin}/kelas/${c.slug}`);
                            toast.success('Link kelas disalin!');
                          }}
                          className="hover:text-foreground text-muted-foreground p-0.5 rounded transition-colors"
                          title="Salin link kelas"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 min-h-[40px]">{c.description || 'Tidak ada deskripsi'}</p>
                  </div>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 border-t">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button variant="default" size="sm" onClick={() => navigate('/admin/lms/' + c.id)}>
                      <LayoutDashboard className="w-4 h-4 mr-1.5" /> Buka Studio
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => window.open('/kelas/' + (c.slug || c.id), '_blank')}>
                      <ExternalLink className="w-3.5 h-3.5 mr-1" /> Publik
                    </Button>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(c)}><Pencil className="w-4 h-4 text-muted-foreground hover:text-foreground" /></Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild><Button variant="ghost" size="icon"><Trash2 className="w-4 h-4 text-destructive/70 hover:text-destructive" /></Button></AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader><AlertDialogTitle>Hapus kursus?</AlertDialogTitle><AlertDialogDescription>Kursus "{c.title}" beserta semua modul dan materinya akan dihapus permanen.</AlertDialogDescription></AlertDialogHeader>
                        <AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction onClick={() => remove.mutate(c.id)}>Hapus</AlertDialogAction></AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border rounded-lg border-dashed">
            <GraduationCap className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground mb-4">Belum ada kursus di sistem Anda.</p>
            <Button onClick={openNew}><Plus className="w-4 h-4 mr-1" /> Buat Kursus Pertama</Button>
          </div>
        )}
      </div>

      {/* Course Dialog */}
      <Dialog open={dialog.open} onOpenChange={(o) => { if (!o) setDialog({ open: false, course: null }); }}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{dialog.course?.id ? 'Edit Metadata' : 'Tambah'} Kursus</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Judul Kursus</Label><Input value={dialog.course?.title || ''} onChange={e => setDialog(p => ({ ...p, course: { ...p.course!, title: e.target.value } }))} placeholder="Misal: Mahir Copywriting 101" /></div>

            {/* Custom URL Slug */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <Label className="text-xs font-medium">URL Slug (Custom Link)</Label>
                <button
                  type="button"
                  onClick={() => {
                    if (dialog.course?.title) {
                      setDialog(p => ({
                        ...p,
                        course: { ...p.course!, slug: slugifyCourse(dialog.course!.title!) }
                      }));
                    }
                  }}
                  className="text-[11px] text-primary hover:underline inline-flex items-center gap-1 font-medium"
                >
                  <Sparkles className="w-3 h-3 text-amber-500" /> Buat dari Judul
                </button>
              </div>
              <div className="flex items-center rounded-md border border-input bg-background overflow-hidden text-xs">
                <span className="bg-muted px-2.5 py-1.5 text-muted-foreground font-mono border-r select-none shrink-0">
                  /kelas/
                </span>
                <Input
                  className="border-0 shadow-none focus-visible:ring-0 font-mono text-xs h-8 px-2 flex-1"
                  value={dialog.course?.slug || ''}
                  onChange={e => {
                    const sanitized = e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9-]/g, '-')
                      .replace(/-+/g, '-');
                    setDialog(p => ({
                      ...p,
                      course: { ...p.course!, slug: sanitized }
                    }));
                  }}
                  placeholder="misal: gemini-canvas-for-teacher"
                />
              </div>
            </div>

            <div><Label>Deskripsi Singkat</Label><Textarea value={dialog.course?.description || ''} onChange={e => setDialog(p => ({ ...p, course: { ...p.course!, description: e.target.value } }))} rows={3} /></div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div><Label>Estimasi Durasi</Label><Input value={dialog.course?.estimated_duration || ''} onChange={e => setDialog(p => ({ ...p, course: { ...p.course!, estimated_duration: e.target.value } }))} placeholder="Misal: 2 Jam" /></div>
              <div><Label>Level / Tingkat</Label><Input value={dialog.course?.level || ''} onChange={e => setDialog(p => ({ ...p, course: { ...p.course!, level: e.target.value } }))} placeholder="Misal: Pemula" /></div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div><Label>Kategori (opsional)</Label><Input value={dialog.course?.category || ''} onChange={e => setDialog(p => ({ ...p, course: { ...p.course!, category: e.target.value } }))} placeholder="Misal: AI & No-Code" /></div>
              <div><Label>Badge Tag (opsional)</Label><Input value={dialog.course?.badge_tag || ''} onChange={e => setDialog(p => ({ ...p, course: { ...p.course!, badge_tag: e.target.value } }))} placeholder="Misal: Best Seller / Populer" /></div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div><Label>Harga Coret / Normal (Rp)</Label><Input type="number" value={dialog.course?.original_price ?? ''} onChange={e => setDialog(p => ({ ...p, course: { ...p.course!, original_price: e.target.value ? parseFloat(e.target.value) : null } }))} placeholder="Misal: 890000" /></div>
              <div><Label>Harga Promo / Jual (Rp)</Label><Input type="number" value={dialog.course?.price ?? ''} onChange={e => setDialog(p => ({ ...p, course: { ...p.course!, price: e.target.value ? parseFloat(e.target.value) : 0 } }))} placeholder="0 untuk Gratis" /></div>
            </div>

            {/* Key Points / Kemampuan yang Didapat */}
            <CourseArrayFieldEditor
              title="Key Points & Kemampuan yang Didapat"
              subtitle="Fokus praktis yang akan dikuasai siswa setelah menyelesaikan kelas ini (tampil di tab Tentang Kelas)."
              items={dialog.course?.key_points}
              defaultItems={DEFAULT_COURSE_KEY_POINTS}
              placeholder="Contoh: Panduan langkah demi langkah dari nol hingga project selesai"
              onChange={items => setDialog(p => ({ ...p, course: { ...p.course!, key_points: items } }))}
              itemLabel="Poin Kemampuan"
            />

            {/* Kelas Ini Dirancang Untuk (Target Audience) */}
            <CourseArrayFieldEditor
              title="Kelas Ini Dirancang Untuk (Target Audience)"
              subtitle="Kelompok sasaran yang paling optimal mendapatkan manfaat dari materi ini (tampil di tab Tentang Kelas)."
              items={dialog.course?.target_audience}
              defaultItems={DEFAULT_COURSE_TARGET_AUDIENCE}
              placeholder="Contoh: Guru, Dosen, dan Pendidik yang ingin mengadopsi AI"
              onChange={items => setDialog(p => ({ ...p, course: { ...p.course!, target_audience: items } }))}
              itemLabel="Sasaran Peserta"
            />

            {/* Tools & Perangkat yang Digunakan */}
            <CourseArrayFieldEditor
              title="Tools & Perangkat yang Digunakan"
              subtitle="Software, AI tools, dan platform yang akan digunakan siswa sepanjang pembelajaran (tampil di tab Tools & Syarat)."
              items={dialog.course?.tools_used}
              defaultItems={DEFAULT_COURSE_TOOLS}
              placeholder="Contoh: Claude AI, Google Gemini, CapCut, Canva"
              onChange={items => setDialog(p => ({ ...p, course: { ...p.course!, tools_used: items } }))}
              itemLabel="Tool"
            />

            {/* Prasyarat Mengikuti Kelas */}
            <CourseArrayFieldEditor
              title="Prasyarat Mengikuti Kelas"
              subtitle="Persyaratan teknis atau pengetahuan awal yang dibutuhkan peserta (tampil di tab Tools & Syarat)."
              items={dialog.course?.prerequisites}
              defaultItems={DEFAULT_COURSE_PREREQUISITES}
              placeholder="Contoh: Laptop / Komputer dengan koneksi internet stabil"
              onChange={items => setDialog(p => ({ ...p, course: { ...p.course!, prerequisites: items } }))}
              itemLabel="Syarat"
            />

            <div><Label>URL Video Trailer / Demo (YouTube)</Label><Input value={dialog.course?.trailer_video_url || ''} onChange={e => setDialog(p => ({ ...p, course: { ...p.course!, trailer_video_url: e.target.value } }))} placeholder="https://youtube.com/watch?v=..." /></div>
            <div><Label>URL Gambar Cover (opsional)</Label><Input value={dialog.course?.image_url || ''} onChange={e => setDialog(p => ({ ...p, course: { ...p.course!, image_url: e.target.value } }))} placeholder="https://..." /></div>
            <div><Label>URL Halaman Penjualan / Checkout (opsional)</Label><Input value={dialog.course?.sale_url || ''} onChange={e => setDialog(p => ({ ...p, course: { ...p.course!, sale_url: e.target.value } }))} placeholder="Misal Lynk.id / checkout link" /></div>

            <div className="flex items-center justify-between pt-2 border-t mt-4">
              <div className="flex items-center gap-2"><Switch checked={dialog.course?.is_active !== false} onCheckedChange={v => setDialog(p => ({ ...p, course: { ...p.course!, is_active: v } }))} /><Label>Status Aktif</Label></div>
              <div><Label className="mr-2">Urutan Tampil</Label><Input type="number" className="w-20 inline-flex h-8" value={dialog.course?.order_index ?? 0} onChange={e => setDialog(p => ({ ...p, course: { ...p.course!, order_index: parseInt(e.target.value) || 0 } }))} /></div>
            </div>
          </div>
          <DialogFooter><Button onClick={save}>Simpan Pengaturan</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminLmsCourses;
