import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAdmin } from '@/hooks/useAdmin';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { usePromptCategories } from '@/hooks/usePrompts';
import {
  useAllClaudeSkills, useCreateClaudeSkill, useUpdateClaudeSkill, useDeleteClaudeSkill,
  type ClaudeSkill,
} from '@/hooks/useClaudeSkills';
import { SEGMENT_LABELS, type AutoPromptSegment } from '@/hooks/useAutoPromptTopics';

const SEGMENTS: AutoPromptSegment[] = ['guru', 'content_creator', 'digital_product_creator', 'image_creator'];

const AdminClaudeSkills = () => {
  const { isAdmin, isLoading: authLoading } = useAdmin();
  const navigate = useNavigate();
  const { data: skills, isLoading } = useAllClaudeSkills();
  const { data: categories } = usePromptCategories();
  const createMut = useCreateClaudeSkill();
  const updateMut = useUpdateClaudeSkill();
  const deleteMut = useDeleteClaudeSkill();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !isAdmin) navigate('/admin/login');
  }, [isAdmin, authLoading, navigate]);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<ClaudeSkill | null>(null);

  const [title, setTitle] = useState('');
  const [useCase, setUseCase] = useState('');
  const [description, setDescription] = useState('');
  const [skillContent, setSkillContent] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [segment, setSegment] = useState<string>('none');
  const [tagsStr, setTagsStr] = useState('');
  const [status, setStatus] = useState('published');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const resetForm = () => {
    setTitle(''); setUseCase(''); setDescription(''); setSkillContent('');
    setCategoryId(''); setSegment('none'); setTagsStr(''); setStatus('published'); setImageUrl('');
  };

  const openNew = () => { resetForm(); setEditItem(null); setDialogOpen(true); };
  const openEdit = (s: ClaudeSkill) => {
    setEditItem(s);
    setTitle(s.title);
    setUseCase(s.use_case ?? '');
    setDescription(s.description ?? '');
    setSkillContent(s.skill_content);
    setCategoryId(s.category_id ?? '');
    setSegment(s.segment ?? 'none');
    setTagsStr((s.tags ?? []).join(', '));
    setStatus(s.status);
    setImageUrl(s.image_url ?? '');
    setDialogOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const ext = file.name.split('.').pop();
    const path = `claude-skills/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from('prompt-images').upload(path, file);
    if (error) { toast({ title: 'Upload gagal', description: error.message, variant: 'destructive' }); setUploading(false); return; }
    const { data: urlData } = supabase.storage.from('prompt-images').getPublicUrl(path);
    setImageUrl(urlData.publicUrl);
    setUploading(false);
  };

  const handleSave = async () => {
    const tags = tagsStr.split(',').map(t => t.trim()).filter(Boolean);
    const payload: any = {
      title: title.trim(),
      use_case: useCase.trim() || null,
      description: description.trim() || null,
      skill_content: skillContent,
      category_id: categoryId || null,
      segment: segment === 'none' ? null : segment,
      tags, status,
      image_url: imageUrl || null,
    };
    try {
      if (editItem) await updateMut.mutateAsync({ id: editItem.id, ...payload });
      else await createMut.mutateAsync(payload);
      setDialogOpen(false);
      toast({ title: 'Berhasil disimpan' });
    } catch (e: any) { toast({ title: 'Error', description: e.message, variant: 'destructive' }); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus skill ini?')) return;
    try {
      await deleteMut.mutateAsync(id);
      toast({ title: 'Skill dihapus' });
    } catch (e: any) { toast({ title: 'Error', description: e.message, variant: 'destructive' }); }
  };

  if (authLoading) return <AdminLayout title="Claude Skills"><div className="p-6">Loading...</div></AdminLayout>;

  return (
    <AdminLayout title="Claude Skills">
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">Daftar Claude Skill</h2>
          <Button size="sm" onClick={openNew} className="gap-1"><Plus className="w-4 h-4" /> Tambah</Button>
        </div>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Memuat...</p>
        ) : !skills || skills.length === 0 ? (
          <div className="border border-dashed rounded-md p-6 text-center text-sm text-muted-foreground">
            Belum ada Claude Skill.
          </div>
        ) : (
          <div className="space-y-2">
            {skills.map(s => (
              <div key={s.id} className="border rounded-lg p-3 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <div className="min-w-0 space-y-1 flex-1">
                  <p className="font-medium break-words">{s.title}</p>
                  {s.use_case && <p className="text-xs text-muted-foreground break-words">{s.use_case}</p>}
                  <div className="flex flex-wrap gap-1 items-center">
                    {s.prompt_categories && <Badge variant="secondary">{s.prompt_categories.name}</Badge>}
                    <Badge variant={s.status === 'published' ? 'default' : 'secondary'}>{s.status}</Badge>
                    {s.segment && <Badge variant="outline" className="text-[10px]">{SEGMENT_LABELS[s.segment as AutoPromptSegment] ?? s.segment}</Badge>}
                    {s.is_auto_generated && <Badge variant="outline" className="text-[10px] border-purple-500/40 text-purple-400">AI</Badge>}
                  </div>
                  {(s.tags ?? []).length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {(s.tags ?? []).map(t => <Badge key={t} variant="outline" className="text-xs">{t}</Badge>)}
                    </div>
                  )}
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={() => openEdit(s)}><Pencil className="w-4 h-4" /></Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={() => handleDelete(s.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editItem ? 'Edit Claude Skill' : 'Tambah Claude Skill'}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Judul</Label><Input value={title} onChange={e => setTitle(e.target.value)} /></div>
              <div><Label>Use Case</Label><Input value={useCase} onChange={e => setUseCase(e.target.value)} placeholder="Mis. Membantu guru membuat rubrik penilaian" /></div>
              <div><Label>Deskripsi (opsional)</Label><Input value={description} onChange={e => setDescription(e.target.value)} /></div>
              <div>
                <Label>Skill Content (Markdown)</Label>
                <Textarea value={skillContent} onChange={e => setSkillContent(e.target.value)} className="min-h-[260px] font-mono text-sm" placeholder="# Judul Skill&#10;&#10;## 🎯 Tujuan&#10;...&#10;&#10;## 🤖 Instruksi Sistem untuk Claude&#10;..." />
              </div>
              <div><Label>Kategori</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger><SelectValue placeholder="Pilih kategori" /></SelectTrigger>
                  <SelectContent>{(categories ?? []).map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Segment (opsional)</Label>
                <Select value={segment} onValueChange={setSegment}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">— Tidak ditentukan —</SelectItem>
                    {SEGMENTS.map(s => <SelectItem key={s} value={s}>{SEGMENT_LABELS[s]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Tags (pisahkan koma)</Label><Input value={tagsStr} onChange={e => setTagsStr(e.target.value)} placeholder="claude, system prompt, rubrik" /></div>
              <div><Label>Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Gambar (opsional)</Label>
                {imageUrl && <img src={imageUrl} alt="Preview" className="w-full h-32 object-cover rounded mb-2" />}
                <Input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
              </div>
              <Button onClick={handleSave} disabled={!title.trim() || !skillContent.trim()} className="w-full">Simpan</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AdminClaudeSkills;
