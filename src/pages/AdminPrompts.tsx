import { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAdmin } from '@/hooks/useAdmin';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import {
  usePromptCategories, usePrompts,
  useCreateCategory, useUpdateCategory, useDeleteCategory,
  useCreatePrompt, useUpdatePrompt, useDeletePrompt,
  type PromptCategory, type Prompt, type PromptSection,
} from '@/hooks/usePrompts';

// ---- Category Management ----
const CategoriesTab = () => {
  const { data: categories, isLoading } = usePromptCategories();
  const createCat = useCreateCategory();
  const updateCat = useUpdateCategory();
  const deleteCat = useDeleteCategory();
  const { toast } = useToast();
  const [editCat, setEditCat] = useState<PromptCategory | null>(null);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const openNew = () => { setEditCat(null); setNewName(''); setNewDesc(''); setDialogOpen(true); };
  const openEdit = (c: PromptCategory) => { setEditCat(c); setNewName(c.name); setNewDesc(c.description ?? ''); setDialogOpen(true); };

  const handleSave = async () => {
    try {
      if (editCat) {
        await updateCat.mutateAsync({ id: editCat.id, name: newName, description: newDesc || null });
      } else {
        await createCat.mutateAsync({ name: newName, description: newDesc || undefined });
      }
      setDialogOpen(false);
      toast({ title: 'Berhasil disimpan' });
    } catch (e: any) { toast({ title: 'Error', description: e.message, variant: 'destructive' }); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus kategori ini?')) return;
    try {
      await deleteCat.mutateAsync(id);
      toast({ title: 'Kategori dihapus' });
    } catch (e: any) { toast({ title: 'Error', description: e.message, variant: 'destructive' }); }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">Kategori Prompt</h2>
        <Button size="sm" onClick={openNew} className="gap-1"><Plus className="w-4 h-4" /> Tambah</Button>
      </div>
      <Table>
        <TableHeader><TableRow><TableHead>Nama</TableHead><TableHead>Deskripsi</TableHead><TableHead>Urutan</TableHead><TableHead className="w-24">Aksi</TableHead></TableRow></TableHeader>
        <TableBody>
          {(categories ?? []).map(c => (
            <TableRow key={c.id}>
              <TableCell className="font-medium">{c.name}</TableCell>
              <TableCell className="text-muted-foreground text-sm">{c.description ?? '-'}</TableCell>
              <TableCell>{c.order_index}</TableCell>
              <TableCell className="flex gap-1">
                <Button size="icon" variant="ghost" onClick={() => openEdit(c)}><Pencil className="w-4 h-4" /></Button>
                <Button size="icon" variant="ghost" onClick={() => handleDelete(c.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editCat ? 'Edit Kategori' : 'Tambah Kategori'}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Nama</Label><Input value={newName} onChange={e => setNewName(e.target.value)} /></div>
            <div><Label>Deskripsi</Label><Input value={newDesc} onChange={e => setNewDesc(e.target.value)} /></div>
            <Button onClick={handleSave} disabled={!newName.trim()} className="w-full">Simpan</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// ---- Prompt Management ----
const PromptsTab = () => {
  const { data: categories } = usePromptCategories();
  const { data: prompts, isLoading } = usePrompts();
  const createPrompt = useCreatePrompt();
  const updatePrompt = useUpdatePrompt();
  const deletePrompt = useDeletePrompt();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<Prompt | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [tagsStr, setTagsStr] = useState('');
  const [status, setStatus] = useState('published');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [sections, setSections] = useState<PromptSection[]>([]);
  const [previewType, setPreviewType] = useState('image');
  const [previewUrl, setPreviewUrl] = useState('');

  const resetForm = () => { setTitle(''); setContent(''); setDescription(''); setCategoryId(''); setTagsStr(''); setStatus('published'); setImageUrl(''); setSections([]); setPreviewType('image'); setPreviewUrl(''); };

  const openNew = () => { resetForm(); setEditItem(null); setDialogOpen(true); };
  const openEdit = (p: Prompt) => {
    setEditItem(p);
    setTitle(p.title);
    setContent(p.content);
    setDescription(p.description ?? '');
    setCategoryId(p.category_id ?? '');
    setTagsStr((p.tags ?? []).join(', '));
    setStatus(p.status);
    setImageUrl(p.image_url ?? '');
    setSections(p.sections ?? []);
    setPreviewType(p.preview_type || 'image');
    setPreviewUrl(p.preview_url ?? '');
    setDialogOpen(true);
  };

  const addSection = () => setSections([...sections, { label: '', text: '' }]);
  const removeSection = (idx: number) => setSections(sections.filter((_, i) => i !== idx));
  const updateSection = (idx: number, field: keyof PromptSection, value: string) => {
    const updated = [...sections];
    updated[idx] = { ...updated[idx], [field]: value };
    setSections(updated);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const ext = file.name.split('.').pop();
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from('prompt-images').upload(path, file);
    if (error) { toast({ title: 'Upload gagal', description: error.message, variant: 'destructive' }); setUploading(false); return; }
    const { data: urlData } = supabase.storage.from('prompt-images').getPublicUrl(path);
    setImageUrl(urlData.publicUrl);
    setUploading(false);
  };

  const handleSave = async () => {
    const tags = tagsStr.split(',').map(t => t.trim()).filter(Boolean);
    const validSections = sections.filter(s => s.label.trim() && s.text.trim());
    const payload: any = {
      title, content, description: description || null,
      category_id: categoryId || null, tags, status,
      image_url: imageUrl || null,
      sections: validSections.length > 0 ? validSections : null,
      preview_type: previewType,
      preview_url: previewUrl || null,
    };
    try {
      if (editItem) {
        await updatePrompt.mutateAsync({ id: editItem.id, ...payload });
      } else {
        await createPrompt.mutateAsync(payload as any);
      }
      setDialogOpen(false);
      toast({ title: 'Berhasil disimpan' });
    } catch (e: any) { toast({ title: 'Error', description: e.message, variant: 'destructive' }); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus prompt ini?')) return;
    try {
      await deletePrompt.mutateAsync(id);
      toast({ title: 'Prompt dihapus' });
    } catch (e: any) { toast({ title: 'Error', description: e.message, variant: 'destructive' }); }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">Daftar Prompt</h2>
        <Button size="sm" onClick={openNew} className="gap-1"><Plus className="w-4 h-4" /> Tambah</Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Judul</TableHead>
            <TableHead>Kategori</TableHead>
            <TableHead>Tags</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-24">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {(prompts ?? []).map(p => (
            <TableRow key={p.id}>
              <TableCell className="font-medium max-w-[200px] truncate">{p.title}</TableCell>
              <TableCell><Badge variant="secondary">{p.prompt_categories?.name ?? '-'}</Badge></TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">{(p.tags ?? []).map(t => <Badge key={t} variant="outline" className="text-xs">{t}</Badge>)}</div>
              </TableCell>
              <TableCell><Badge variant={p.status === 'published' ? 'default' : 'secondary'}>{p.status}</Badge></TableCell>
              <TableCell className="flex gap-1">
                <Button size="icon" variant="ghost" onClick={() => openEdit(p)}><Pencil className="w-4 h-4" /></Button>
                <Button size="icon" variant="ghost" onClick={() => handleDelete(p.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editItem ? 'Edit Prompt' : 'Tambah Prompt'}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Judul</Label><Input value={title} onChange={e => setTitle(e.target.value)} /></div>
            <div><Label>Konten Prompt (fallback jika tidak ada sections)</Label><Textarea value={content} onChange={e => setContent(e.target.value)} className="min-h-[120px] font-mono text-sm" /></div>
            
            {/* Sections */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Prompt Sections (multi-prompt)</Label>
                <Button type="button" size="sm" variant="outline" onClick={addSection} className="gap-1"><Plus className="w-3 h-3" /> Tambah Section</Button>
              </div>
              {sections.length === 0 && (
                <p className="text-xs text-muted-foreground">Belum ada section. Jika tidak ada section, kolom "Konten Prompt" di atas akan digunakan.</p>
              )}
              {sections.map((s, idx) => (
                <div key={idx} className="border rounded-lg p-3 space-y-2 relative">
                  <Button type="button" size="icon" variant="ghost" className="absolute top-2 right-2 h-6 w-6" onClick={() => removeSection(idx)}>
                    <X className="w-3 h-3 text-destructive" />
                  </Button>
                  <div><Label className="text-xs">Label Section {idx + 1}</Label><Input value={s.label} onChange={e => updateSection(idx, 'label', e.target.value)} placeholder="Contoh: Prompt Utama" /></div>
                  <div><Label className="text-xs">Konten</Label><Textarea value={s.text} onChange={e => updateSection(idx, 'text', e.target.value)} className="min-h-[100px] font-mono text-sm" /></div>
                </div>
              ))}
            </div>

            <div><Label>Deskripsi (opsional)</Label><Input value={description} onChange={e => setDescription(e.target.value)} /></div>
            <div><Label>Kategori</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger><SelectValue placeholder="Pilih kategori" /></SelectTrigger>
                <SelectContent>{(categories ?? []).map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Tags (pisahkan koma)</Label><Input value={tagsStr} onChange={e => setTagsStr(e.target.value)} placeholder="Gemini, Image, Text" /></div>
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
              <Label>Gambar</Label>
              {imageUrl && <img src={imageUrl} alt="Preview" className="w-full h-32 object-cover rounded mb-2" />}
              <Input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
            </div>
            <div><Label>Tipe Preview</Label>
              <Select value={previewType} onValueChange={setPreviewType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="image">Image (Lightbox)</SelectItem>
                  <SelectItem value="video">Video (YouTube/Embed)</SelectItem>
                  <SelectItem value="website">Website (External Link)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {(previewType === 'video' || previewType === 'website') && (
              <div><Label>Preview URL {previewType === 'video' ? '(YouTube/Embed URL)' : '(Website URL)'}</Label><Input value={previewUrl} onChange={e => setPreviewUrl(e.target.value)} placeholder={previewType === 'video' ? 'https://youtube.com/watch?v=...' : 'https://example.com'} /></div>
            )}
            <Button onClick={handleSave} disabled={!title.trim() || !content.trim()} className="w-full">Simpan</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// ---- Main Admin Page ----
const AdminPrompts = () => {
  const { isAdmin, isLoading } = useAdmin();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !isAdmin) navigate('/admin/login');
  }, [isAdmin, isLoading, navigate]);

  if (isLoading) return <AdminLayout title="Bank Prompt"><div className="p-6">Loading...</div></AdminLayout>;

  return (
    <AdminLayout title="Bank Prompt">
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-bold">Bank Prompt</h1>
        <Tabs defaultValue="prompts">
          <TabsList>
            <TabsTrigger value="prompts">Prompts</TabsTrigger>
            <TabsTrigger value="categories">Kategori</TabsTrigger>
          </TabsList>
          <TabsContent value="prompts"><PromptsTab /></TabsContent>
          <TabsContent value="categories"><CategoriesTab /></TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default AdminPrompts;
