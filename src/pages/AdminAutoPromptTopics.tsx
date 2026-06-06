import { useState, useMemo } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, ListChecks, ScrollText, CheckCircle2, XCircle, Clock, Sparkles, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
import {
  useAutoPromptTopics,
  useCreateAutoPromptTopic,
  useUpdateAutoPromptTopic,
  useDeleteAutoPromptTopic,
  useAutoPromptLogs,
  useDeleteAutoPromptLog,
  SEGMENT_LABELS,
  TIME_SLOT_LABELS,
  type AutoPromptTopic,
  type AutoPromptSegment,
  type AutoPromptTimeSlot,
  type AutoPromptContentType,
} from '@/hooks/useAutoPromptTopics';
import { toast } from 'sonner';

const SEGMENTS: AutoPromptSegment[] = ['guru', 'content_creator', 'digital_product_creator', 'image_creator'];
const TIME_SLOTS: AutoPromptTimeSlot[] = ['pagi', 'siang', 'sore'];

const AdminAutoPromptTopics = () => {
  const { data: topics, isLoading } = useAutoPromptTopics();
  const createMut = useCreateAutoPromptTopic();
  const updateMut = useUpdateAutoPromptTopic();
  const deleteMut = useDeleteAutoPromptTopic();

  const { data: logs, isLoading: logsLoading } = useAutoPromptLogs(100);
  const deleteLogMut = useDeleteAutoPromptLog();

  const [filterSegment, setFilterSegment] = useState<AutoPromptSegment | 'all'>('all');
  const [filterSlot, setFilterSlot] = useState<AutoPromptTimeSlot | 'all' | 'none'>('all');
  const [filterContentType, setFilterContentType] = useState<AutoPromptContentType | 'all'>('all');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AutoPromptTopic | null>(null);
  const [form, setForm] = useState<{ segment: AutoPromptSegment; topic: string; time_slot: AutoPromptTimeSlot | 'none'; is_active: boolean; content_type: AutoPromptContentType }>({
    segment: 'guru', topic: '', time_slot: 'none', is_active: true, content_type: 'prompt',
  });
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!topics) return [];
    return topics.filter(t => {
      if (filterSegment !== 'all' && t.segment !== filterSegment) return false;
      if (filterSlot === 'none' && t.time_slot !== null) return false;
      if (filterSlot !== 'all' && filterSlot !== 'none' && t.time_slot !== filterSlot) return false;
      if (filterContentType !== 'all' && (t.content_type ?? 'prompt') !== filterContentType) return false;
      return true;
    });
  }, [topics, filterSegment, filterSlot, filterContentType]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { total: topics?.length ?? 0, active: 0, skills: 0 };
    SEGMENTS.forEach(s => { c[s] = 0; });
    topics?.forEach(t => {
      c[t.segment] = (c[t.segment] || 0) + 1;
      if (t.is_active) c.active++;
      if ((t.content_type ?? 'prompt') === 'skill') c.skills++;
    });
    return c;
  }, [topics]);

  const openCreate = () => {
    setEditing(null);
    setForm({ segment: 'guru', topic: '', time_slot: 'none', is_active: true, content_type: 'prompt' });
    setDialogOpen(true);
  };

  const openEdit = (t: AutoPromptTopic) => {
    setEditing(t);
    setForm({
      segment: t.segment, topic: t.topic, time_slot: t.time_slot ?? 'none', is_active: t.is_active,
      content_type: (t.content_type ?? 'prompt') as AutoPromptContentType,
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.topic.trim()) {
      toast.error('Topik wajib diisi');
      return;
    }
    const payload = {
      segment: form.segment,
      topic: form.topic.trim(),
      time_slot: form.time_slot === 'none' ? null : form.time_slot,
      is_active: form.is_active,
      content_type: form.content_type,
    };
    try {
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, ...payload });
        toast.success('Topik diperbarui');
      } else {
        await createMut.mutateAsync(payload);
        toast.success('Topik ditambahkan');
      }
      setDialogOpen(false);
    } catch (e: any) {
      toast.error(e?.message || 'Gagal menyimpan');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteMut.mutateAsync(deleteId);
      toast.success('Topik dihapus');
    } catch (e: any) {
      toast.error(e?.message || 'Gagal menghapus');
    }
    setDeleteId(null);
  };

  return (
    <AdminLayout title="Auto-Prompt Topik & Log">
      <div className="space-y-4 max-w-4xl mx-auto px-2 py-4">
        <Tabs defaultValue="topics">
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="topics"><ListChecks className="w-4 h-4 mr-1" /> Topic Pool</TabsTrigger>
            <TabsTrigger value="logs"><ScrollText className="w-4 h-4 mr-1" /> Log Eksekusi</TabsTrigger>
          </TabsList>

          {/* TOPICS TAB */}
          <TabsContent value="topics" className="space-y-3 mt-3">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <p className="text-xs text-muted-foreground">
                Pool topik untuk auto-generate prompt. Sistem akan memilih topik aktif sesuai segment & time slot (least-recently-used).
              </p>
              <div className="flex gap-2 shrink-0">
                <RunNowButton />
                <Button size="sm" onClick={openCreate}>
                  <Plus className="w-4 h-4 mr-1" /> Tambah Topik
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
              <div className="border rounded-md p-2 bg-card">
                <p className="text-[10px] text-muted-foreground uppercase">Total</p>
                <p className="text-lg font-semibold">{counts.total}</p>
              </div>
              <div className="border rounded-md p-2 bg-card">
                <p className="text-[10px] text-muted-foreground uppercase">Aktif</p>
                <p className="text-lg font-semibold text-emerald-500">{counts.active}</p>
              </div>
              <div className="border rounded-md p-2 bg-card">
                <p className="text-[10px] text-muted-foreground uppercase">Guru</p>
                <p className="text-lg font-semibold">{counts.guru}</p>
              </div>
              <div className="border rounded-md p-2 bg-card">
                <p className="text-[10px] text-muted-foreground uppercase">Kreator</p>
                <p className="text-lg font-semibold">{(counts.content_creator || 0) + (counts.digital_product_creator || 0)}</p>
              </div>
              <div className="border rounded-md p-2 bg-card">
                <p className="text-[10px] text-muted-foreground uppercase">Skills</p>
                <p className="text-lg font-semibold text-purple-400">{counts.skills}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <Select value={filterSegment} onValueChange={(v) => setFilterSegment(v as any)}>
                <SelectTrigger><SelectValue placeholder="Segment" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Segment</SelectItem>
                  {SEGMENTS.map(s => <SelectItem key={s} value={s}>{SEGMENT_LABELS[s]}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filterSlot} onValueChange={(v) => setFilterSlot(v as any)}>
                <SelectTrigger><SelectValue placeholder="Time Slot" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Slot</SelectItem>
                  <SelectItem value="none">Tanpa Slot (Any)</SelectItem>
                  {TIME_SLOTS.map(s => <SelectItem key={s} value={s}>{TIME_SLOT_LABELS[s]}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filterContentType} onValueChange={(v) => setFilterContentType(v as any)}>
                <SelectTrigger><SelectValue placeholder="Tipe" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Tipe</SelectItem>
                  <SelectItem value="prompt">Prompt Biasa</SelectItem>
                  <SelectItem value="skill">Claude Skill</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isLoading ? (
              <p className="text-sm text-muted-foreground">Memuat...</p>
            ) : filtered.length === 0 ? (
              <div className="border border-dashed rounded-md p-6 text-center text-sm text-muted-foreground">
                Belum ada topik untuk filter ini.
              </div>
            ) : (
              <div className="space-y-2">
                {filtered.map((t) => (
                  <div key={t.id} className="border rounded-md p-3 bg-card">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium break-words">{t.topic}</p>
                        <div className="flex items-center gap-1.5 flex-wrap mt-1.5">
                          <Badge variant="outline" className="text-[10px]">{SEGMENT_LABELS[t.segment]}</Badge>
                          {(t.content_type ?? 'prompt') === 'skill' ? (
                            <Badge className="text-[10px] bg-purple-600 hover:bg-purple-600">Claude Skill</Badge>
                          ) : (
                            <Badge variant="outline" className="text-[10px]">Prompt</Badge>
                          )}
                          {t.time_slot ? (
                            <Badge variant="secondary" className="text-[10px]">{TIME_SLOT_LABELS[t.time_slot]}</Badge>
                          ) : (
                            <Badge variant="secondary" className="text-[10px]">Any Slot</Badge>
                          )}
                          {t.is_active ? (
                            <Badge className="text-[10px] bg-emerald-600 hover:bg-emerald-600">Aktif</Badge>
                          ) : (
                            <Badge variant="secondary" className="text-[10px]">Nonaktif</Badge>
                          )}
                          {t.last_used_at && (
                            <span className="text-[10px] text-muted-foreground">
                              Dipakai: {new Date(t.last_used_at).toLocaleDateString('id-ID')}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={() => openEdit(t)}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0 text-destructive" onClick={() => setDeleteId(t.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* LOGS TAB */}
          <TabsContent value="logs" className="space-y-3 mt-3">
            <p className="text-xs text-muted-foreground">
              100 eksekusi terakhir auto-generate prompt. Cek detail key, model, dan error di sini.
            </p>
            {logsLoading ? (
              <p className="text-sm text-muted-foreground">Memuat...</p>
            ) : !logs || logs.length === 0 ? (
              <div className="border border-dashed rounded-md p-6 text-center text-sm text-muted-foreground">
                Belum ada log eksekusi.
              </div>
            ) : (
              <div className="space-y-2">
                {logs.map((l) => (
                  <div key={l.id} className="border rounded-md p-3 bg-card">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {l.status === 'success' ? (
                            <Badge className="text-[10px] bg-emerald-600 hover:bg-emerald-600 gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Sukses
                            </Badge>
                          ) : (
                            <Badge variant="destructive" className="text-[10px] gap-1">
                              <XCircle className="w-3 h-3" /> {l.status}
                            </Badge>
                          )}
                          {l.segment && <Badge variant="outline" className="text-[10px]">{SEGMENT_LABELS[l.segment]}</Badge>}
                          {l.time_slot && <Badge variant="secondary" className="text-[10px]">{TIME_SLOT_LABELS[l.time_slot]}</Badge>}
                          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {new Date(l.run_at).toLocaleString('id-ID')}
                          </span>
                        </div>
                        {l.topic && <p className="text-xs mt-1.5 break-words"><span className="text-muted-foreground">Topik:</span> {l.topic}</p>}
                        {(l.used_key_label || l.used_model) && (
                          <p className="text-[10px] text-muted-foreground mt-1">
                            {l.used_key_label && `Key: ${l.used_key_label}`}
                            {l.used_key_label && l.used_model && ' • '}
                            {l.used_model && `Model: ${l.used_model}`}
                          </p>
                        )}
                        {l.error && <p className="text-[10px] text-destructive mt-1 break-words">{l.error}</p>}
                      </div>
                      <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0 text-destructive" onClick={() => deleteLogMut.mutate(l.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* FORM DIALOG */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editing ? 'Edit Topik' : 'Tambah Topik'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label className="text-xs">Segment</Label>
                <Select value={form.segment} onValueChange={(v) => setForm({ ...form, segment: v as AutoPromptSegment })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {SEGMENTS.map(s => <SelectItem key={s} value={s}>{SEGMENT_LABELS[s]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Tipe Konten</Label>
                <Select value={form.content_type} onValueChange={(v) => setForm({ ...form, content_type: v as AutoPromptContentType })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="prompt">Prompt Biasa</SelectItem>
                    <SelectItem value="skill">Claude Skill</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Topik</Label>
                <Input
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                  placeholder="Mis. Prompt LKPD matematika SD"
                />
              </div>
              <div>
                <Label className="text-xs">Time Slot (opsional)</Label>
                <Select value={form.time_slot} onValueChange={(v) => setForm({ ...form, time_slot: v as any })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Any Slot (semua waktu)</SelectItem>
                    {TIME_SLOTS.map(s => <SelectItem key={s} value={s}>{TIME_SLOT_LABELS[s]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-xs">Aktif</Label>
                <Switch checked={form.is_active} onCheckedChange={(v) => setForm({ ...form, is_active: v })} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
              <Button onClick={handleSubmit} disabled={createMut.isPending || updateMut.isPending}>
                Simpan
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus topik?</AlertDialogTitle>
              <AlertDialogDescription>Tindakan ini tidak dapat dibatalkan.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete}>Hapus</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AdminLayout>
  );
};

const RunNowButton = () => {
  const qc = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [slot, setSlot] = useState<AutoPromptTimeSlot | 'auto'>('auto');
  const run = async () => {
    setLoading(true);
    try {
      const body: any = {};
      if (slot !== 'auto') body.time_slot = slot;
      const { data, error } = await supabase.functions.invoke('auto-generate-prompt', { body });
      if (error) throw error;
      if (!data?.ok) throw new Error(data?.error || 'Gagal generate');
      toast.success(`Prompt dibuat: ${data.title}`);
      qc.invalidateQueries({ queryKey: ['auto_prompt_logs'] });
      qc.invalidateQueries({ queryKey: ['prompts'] });
    } catch (e: any) {
      toast.error(e?.message || 'Gagal');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="flex gap-1">
      <Select value={slot} onValueChange={(v) => setSlot(v as any)}>
        <SelectTrigger className="h-9 w-24 text-xs"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="auto">Auto</SelectItem>
          <SelectItem value="pagi">Pagi</SelectItem>
          <SelectItem value="siang">Siang</SelectItem>
          <SelectItem value="sore">Sore</SelectItem>
        </SelectContent>
      </Select>
      <Button size="sm" variant="default" onClick={run} disabled={loading} className="bg-primary">
        {loading ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Sparkles className="w-4 h-4 mr-1" />}
        Generate Sekarang
      </Button>
    </div>
  );
};

export default AdminAutoPromptTopics;
