import React, { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAdminPromoMaterials, type PromoMaterial, type PromoMaterialFile } from '@/hooks/usePromoMaterials';
import { useProducts } from '@/hooks/useProducts';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { TierBadge, tierBorderClass } from '@/components/member/TierBadge';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Plus, Pencil, Trash2, Package, Upload, Link as LinkIcon, FileText, X, Eye, EyeOff } from 'lucide-react';

type MemberTier = 'free' | 'premium' | 'vip';

interface StagedFile {
  file?: File;
  url?: string;
  name: string;
  caption: string;
  content?: string;
  fileType: string;
}

// Sub-component: File list for a material (used inside accordion & edit dialog)
function MaterialFiles({ materialId }: { materialId: string }) {
  const { addFile, deleteFile, uploadFile } = useAdminPromoMaterials();
  const { toast } = useToast();
  const [adding, setAdding] = useState(false);
  const [fileMode, setFileMode] = useState<'upload' | 'link' | 'text'>('upload');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkName, setLinkName] = useState('');
  const [caption, setCaption] = useState('');
  const [textContent, setTextContent] = useState('');
  const [textLabel, setTextLabel] = useState('');
  const [uploading, setUploading] = useState(false);

  const filesQuery = useQuery({
    queryKey: ['promo-material-files', materialId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('promo_material_files')
        .select('*')
        .eq('material_id', materialId)
        .order('order_index', { ascending: true });
      if (error) throw error;
      return data as unknown as PromoMaterialFile[];
    },
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const path = `${materialId}/${Date.now()}-${file.name}`;
      const url = await uploadFile(file, path);
      const fileType = file.type.startsWith('image') ? 'image' : file.type.startsWith('video') ? 'video' : 'file';
      await addFile.mutateAsync({
        material_id: materialId,
        file_url: url,
        file_type: fileType,
        file_name: file.name,
        caption: caption || null,
        order_index: filesQuery.data?.length || 0,
      });
      setCaption('');
      setAdding(false);
    } catch (err: any) {
      toast({ title: 'Gagal upload', description: err.message, variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };

  const handleAddLink = async () => {
    if (!linkUrl.trim()) return;
    try {
      await addFile.mutateAsync({
        material_id: materialId,
        file_url: linkUrl,
        file_type: 'link',
        file_name: linkName || linkUrl,
        caption: caption || null,
        order_index: filesQuery.data?.length || 0,
      });
      setLinkUrl('');
      setLinkName('');
      setCaption('');
      setAdding(false);
    } catch {}
  };

  const handleAddText = async () => {
    if (!textLabel.trim() || !textContent.trim()) return;
    try {
      await addFile.mutateAsync({
        material_id: materialId,
        file_url: '#',
        file_type: 'text',
        file_name: textLabel,
        content: textContent,
        order_index: filesQuery.data?.length || 0,
      } as any);
      setTextLabel('');
      setTextContent('');
      setAdding(false);
    } catch {}
  };

  const handleDelete = async (id: string) => {
    if (confirm('Hapus file ini?')) {
      await deleteFile.mutateAsync(id);
    }
  };

  return (
    <div className="pl-4 border-l-2 border-muted space-y-2 mt-2">
      {filesQuery.isLoading ? (
        <Skeleton className="h-8 w-full" />
      ) : filesQuery.data && filesQuery.data.length > 0 ? (
        filesQuery.data.map(f => (
          <div key={f.id} className="flex items-center gap-2 text-sm bg-muted/50 rounded p-2">
            <span className="flex-1 truncate">
              {f.file_type === 'text' ? <FileText className="w-3 h-3 inline mr-1" /> : f.file_type === 'link' ? <LinkIcon className="w-3 h-3 inline mr-1" /> : <FileText className="w-3 h-3 inline mr-1" />}
              {f.file_name}
              {f.file_type === 'text' && <Badge variant="secondary" className="ml-1 text-[10px]">Teks</Badge>}
            </span>
            {f.caption && <span className="text-xs text-muted-foreground truncate max-w-32">{f.caption}</span>}
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDelete(f.id)}>
              <Trash2 className="w-3 h-3 text-destructive" />
            </Button>
          </div>
        ))
      ) : (
        <p className="text-xs text-muted-foreground">Belum ada file</p>
      )}

      {adding ? (
        <div className="space-y-2 bg-muted/30 p-3 rounded">
          <div className="flex gap-2">
            <Button size="sm" variant={fileMode === 'upload' ? 'default' : 'outline'} onClick={() => setFileMode('upload')}>
              <Upload className="w-3 h-3 mr-1" /> Upload
            </Button>
            <Button size="sm" variant={fileMode === 'link' ? 'default' : 'outline'} onClick={() => setFileMode('link')}>
              <LinkIcon className="w-3 h-3 mr-1" /> Link
            </Button>
            <Button size="sm" variant={fileMode === 'text' ? 'default' : 'outline'} onClick={() => setFileMode('text')}>
              <FileText className="w-3 h-3 mr-1" /> Teks
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setAdding(false)} className="ml-auto">
              <X className="w-3 h-3" />
            </Button>
          </div>
          {fileMode === 'upload' ? (
            <>
              <Input placeholder="Caption/deskripsi (opsional)" value={caption} onChange={e => setCaption(e.target.value)} />
              <div>
                <Input type="file" onChange={handleUpload} disabled={uploading} />
                {uploading && <p className="text-xs text-muted-foreground mt-1">Uploading...</p>}
              </div>
            </>
          ) : fileMode === 'link' ? (
            <div className="space-y-2">
              <Input placeholder="Caption/deskripsi (opsional)" value={caption} onChange={e => setCaption(e.target.value)} />
              <Input placeholder="Nama file" value={linkName} onChange={e => setLinkName(e.target.value)} />
              <Input placeholder="URL link" value={linkUrl} onChange={e => setLinkUrl(e.target.value)} />
              <Button size="sm" onClick={handleAddLink} disabled={!linkUrl.trim()}>Simpan Link</Button>
            </div>
          ) : (
            <div className="space-y-2">
              <Input placeholder="Judul/Label (misal: Copy Promo WA)" value={textLabel} onChange={e => setTextLabel(e.target.value)} />
              <Textarea
                placeholder="Tulis konten teks/copy promosi di sini..."
                value={textContent}
                onChange={e => setTextContent(e.target.value)}
                className="min-h-[150px] font-mono text-sm"
              />
              <Button size="sm" onClick={handleAddText} disabled={!textLabel.trim() || !textContent.trim()}>Simpan Teks</Button>
            </div>
          )}
        </div>
      ) : (
        <Button size="sm" variant="outline" onClick={() => setAdding(true)}>
          <Plus className="w-3 h-3 mr-1" /> Tambah File
        </Button>
      )}
    </div>
  );
}

// Staged files section for the dialog
function StagedFilesSection({ stagedFiles, setStagedFiles }: {
  stagedFiles: StagedFile[];
  setStagedFiles: React.Dispatch<React.SetStateAction<StagedFile[]>>;
}) {
  const [mode, setMode] = useState<'upload' | 'link' | 'text'>('upload');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkName, setLinkName] = useState('');
  const [caption, setCaption] = useState('');
  const [textLabel, setTextLabel] = useState('');
  const [textContent, setTextContent] = useState('');

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newFiles: StagedFile[] = Array.from(files).map(f => ({
      file: f,
      name: f.name,
      caption: caption,
      fileType: f.type.startsWith('image') ? 'image' : f.type.startsWith('video') ? 'video' : 'file',
    }));
    setStagedFiles(prev => [...prev, ...newFiles]);
    setCaption('');
    e.target.value = '';
  };

  const handleAddLink = () => {
    if (!linkUrl.trim()) return;
    setStagedFiles(prev => [...prev, {
      url: linkUrl,
      name: linkName || linkUrl,
      caption,
      fileType: 'link',
    }]);
    setLinkUrl('');
    setLinkName('');
    setCaption('');
  };

  const handleAddText = () => {
    if (!textLabel.trim() || !textContent.trim()) return;
    setStagedFiles(prev => [...prev, {
      name: textLabel,
      caption: '',
      content: textContent,
      fileType: 'text',
      url: '#',
    }]);
    setTextLabel('');
    setTextContent('');
  };

  const removeStaged = (index: number) => {
    setStagedFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3 border rounded-lg p-3 bg-muted/20">
      <Label className="text-sm font-medium">File / Link (opsional)</Label>
      
      {stagedFiles.length > 0 && (
        <div className="space-y-1">
          {stagedFiles.map((sf, i) => (
            <div key={i} className="flex items-center gap-2 text-sm bg-muted/50 rounded p-2">
              <span className="flex-1 truncate">
                {sf.fileType === 'text' ? <FileText className="w-3 h-3 inline mr-1" /> : sf.fileType === 'link' ? <LinkIcon className="w-3 h-3 inline mr-1" /> : <FileText className="w-3 h-3 inline mr-1" />}
                {sf.name}
                {sf.fileType === 'text' && <Badge variant="secondary" className="ml-1 text-[10px]">Teks</Badge>}
              </span>
              {sf.caption && <span className="text-xs text-muted-foreground truncate max-w-24">{sf.caption}</span>}
              <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={() => removeStaged(i)}>
                <X className="w-3 h-3 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <Button type="button" size="sm" variant={mode === 'upload' ? 'default' : 'outline'} onClick={() => setMode('upload')}>
          <Upload className="w-3 h-3 mr-1" /> Upload
        </Button>
        <Button type="button" size="sm" variant={mode === 'link' ? 'default' : 'outline'} onClick={() => setMode('link')}>
          <LinkIcon className="w-3 h-3 mr-1" /> Link
        </Button>
        <Button type="button" size="sm" variant={mode === 'text' ? 'default' : 'outline'} onClick={() => setMode('text')}>
          <FileText className="w-3 h-3 mr-1" /> Teks
        </Button>
      </div>

      {mode === 'upload' ? (
        <>
          <Input placeholder="Caption/deskripsi (opsional)" value={caption} onChange={e => setCaption(e.target.value)} />
          <Input type="file" multiple onChange={handleFileSelect} />
        </>
      ) : mode === 'link' ? (
        <div className="space-y-2">
          <Input placeholder="Caption/deskripsi (opsional)" value={caption} onChange={e => setCaption(e.target.value)} />
          <Input placeholder="Nama file" value={linkName} onChange={e => setLinkName(e.target.value)} />
          <Input placeholder="URL link" value={linkUrl} onChange={e => setLinkUrl(e.target.value)} />
          <Button type="button" size="sm" onClick={handleAddLink} disabled={!linkUrl.trim()}>
            <Plus className="w-3 h-3 mr-1" /> Tambah Link
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          <Input placeholder="Judul/Label (misal: Copy Promo WA)" value={textLabel} onChange={e => setTextLabel(e.target.value)} />
          <Textarea
            placeholder="Tulis konten teks/copy promosi di sini..."
            value={textContent}
            onChange={e => setTextContent(e.target.value)}
            className="min-h-[150px] font-mono text-sm"
          />
          <Button type="button" size="sm" onClick={handleAddText} disabled={!textLabel.trim() || !textContent.trim()}>
            <Plus className="w-3 h-3 mr-1" /> Tambah Teks
          </Button>
        </div>
      )}
    </div>
  );
}

const AdminPromoMaterials = () => {
  const { materialsQuery, createMaterial, updateMaterial, deleteMaterial, addFile, uploadFile } = useAdminPromoMaterials();
  const productsQuery = useProducts();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PromoMaterial | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('');
  const [minTier, setMinTier] = useState<MemberTier>('free');
  const [stagedFiles, setStagedFiles] = useState<StagedFile[]>([]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setType('');
    setMinTier('free');
    setEditing(null);
    setStagedFiles([]);
  };

  const openAdd = (productId: string) => {
    resetForm();
    setSelectedProductId(productId);
    setDialogOpen(true);
  };

  const openEdit = (m: PromoMaterial) => {
    setEditing(m);
    setSelectedProductId(m.product_id || '');
    setTitle(m.title);
    setDescription(m.description || '');
    setType(m.type);
    setMinTier(m.min_tier);
    setStagedFiles([]);
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!title.trim() || !type.trim()) {
      toast({ title: 'Judul dan tipe wajib diisi', variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      let materialId: string;

      if (editing) {
        await updateMaterial.mutateAsync({ id: editing.id, title, description: description || null, type, min_tier: minTier } as any);
        materialId = editing.id;
      } else {
        const materialsForProduct = materialsQuery.data?.filter(m => m.product_id === selectedProductId) || [];
        const result = await createMaterial.mutateAsync({
          title, description: description || null, type, min_tier: minTier,
          product_id: selectedProductId, order_index: materialsForProduct.length,
        } as any);
        materialId = (result as any).id;
      }

      // Process staged files
      for (let i = 0; i < stagedFiles.length; i++) {
        const sf = stagedFiles[i];
        let fileUrl = sf.url || '';
        
        if (sf.file) {
          const path = `${materialId}/${Date.now()}-${sf.file.name}`;
          fileUrl = await uploadFile(sf.file, path);
        }

        const filePayload: any = {
          material_id: materialId,
          file_url: fileUrl || '#',
          file_type: sf.fileType,
          file_name: sf.name,
          caption: sf.caption || null,
          order_index: i,
        };
        if (sf.content) {
          filePayload.content = sf.content;
        }

        await addFile.mutateAsync(filePayload);
      }

      setDialogOpen(false);
      resetForm();
    } catch (err: any) {
      toast({ title: 'Gagal menyimpan', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Hapus materi ini beserta semua file-nya?')) {
      await deleteMaterial.mutateAsync(id);
    }
  };

  const products = productsQuery.data || [];
  const materials = materialsQuery.data || [];
  const isLoading = productsQuery.isLoading || materialsQuery.isLoading;

  return (
    <AdminLayout title="Materi Promosi">
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Package className="w-6 h-6" />
          <h1 className="text-2xl font-bold">Materi Promosi per Produk</h1>
        </div>
        <p className="text-muted-foreground text-sm">Kelola materi promosi untuk setiap produk digital. Tambahkan banner, caption, source code, dll.</p>

        {isLoading ? (
          <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}</div>
        ) : products.length === 0 ? (
          <p className="text-center py-12 text-muted-foreground">Belum ada produk. Tambahkan produk dulu di menu Produk.</p>
        ) : (
          <Accordion type="multiple" className="space-y-2">
            {products.map(product => {
              const productMaterials = materials.filter(m => m.product_id === product.id);
              return (
                <AccordionItem key={product.id} value={product.id} className="border rounded-lg px-4">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-3">
                      {product.image_url && (
                        <img src={product.image_url} alt="" className="w-10 h-10 rounded object-cover" />
                      )}
                      <div className="text-left">
                        <p className="font-semibold">{product.title}</p>
                        <p className="text-xs text-muted-foreground">{productMaterials.length} materi promosi</p>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-3 pb-2">
                      {productMaterials.length > 0 ? (() => {
                        const groupedByType = productMaterials.reduce((acc, m) => {
                          const key = m.type;
                          if (!acc[key]) acc[key] = [];
                          acc[key].push(m);
                          return acc;
                        }, {} as Record<string, typeof productMaterials>);
                        const typeKeys = Object.keys(groupedByType).sort();
                        return (
                          <div className="space-y-4">
                            {typeKeys.map(type => (
                              <div key={type}>
                                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                                  {type} ({groupedByType[type].length})
                                </h4>
                                <Accordion type="multiple" className="space-y-1">
                                  {groupedByType[type].map(m => (
                                    <AccordionItem key={m.id} value={m.id} className={`border rounded px-3 border-l-4 ${tierBorderClass[m.min_tier]} ${!m.is_active ? 'opacity-50' : ''}`}>
                                      <AccordionTrigger className="hover:no-underline py-2">
                                        <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-2 flex-1 min-w-0">
                                          <span className="font-medium text-sm truncate">{m.title}</span>
                                          <div className="flex flex-wrap items-center gap-1">
                                            <TierBadge tier={m.min_tier} />
                                            {!m.is_active && <Badge variant="secondary" className="text-xs">Hidden</Badge>}
                                          </div>
                                          <div className="md:ml-auto flex gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                                            <Button
                                              variant="ghost"
                                              size="icon"
                                              className="h-7 w-7"
                                              title={m.is_active ? 'Sembunyikan' : 'Tampilkan'}
                                              onClick={() => updateMaterial.mutate({ id: m.id, is_active: !m.is_active } as any)}
                                            >
                                              {m.is_active ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3 text-muted-foreground" />}
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(m)}>
                                              <Pencil className="w-3 h-3" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDelete(m.id)}>
                                              <Trash2 className="w-3 h-3 text-destructive" />
                                            </Button>
                                          </div>
                                        </div>
                                      </AccordionTrigger>
                                      <AccordionContent>
                                        {m.description && <p className="text-sm text-muted-foreground mb-2">{m.description}</p>}
                                        <MaterialFiles materialId={m.id} />
                                      </AccordionContent>
                                    </AccordionItem>
                                  ))}
                                </Accordion>
                              </div>
                            ))}
                          </div>
                        );
                      })() : (
                        <p className="text-sm text-muted-foreground">Belum ada materi untuk produk ini</p>
                      )}
                      <Button size="sm" variant="outline" onClick={() => openAdd(product.id)}>
                        <Plus className="w-4 h-4 mr-1" /> Tambah Materi
                      </Button>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        )}

        <Dialog open={dialogOpen} onOpenChange={open => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogContent className="max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? 'Edit Materi' : 'Tambah Materi Baru'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Judul Materi</Label>
                <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Contoh: Banner Instagram" />
              </div>
              <div className="space-y-2">
                <Label>Tipe Materi</Label>
                <Input value={type} onChange={e => setType(e.target.value)} placeholder="Contoh: Banner, Copy Promosi, Source Code LP" />
              </div>
              <div className="space-y-2">
                <Label>Deskripsi (opsional)</Label>
                <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Deskripsi materi" />
              </div>
              <div className="space-y-2">
                <Label>Min. Tier Akses</Label>
                <Select value={minTier} onValueChange={v => setMinTier(v as MemberTier)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="free">Free</SelectItem>
                    <SelectItem value="premium">Premium</SelectItem>
                    <SelectItem value="vip">VIP</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Staged files for new material / additional files for edit */}
              <StagedFilesSection stagedFiles={stagedFiles} setStagedFiles={setStagedFiles} />

              {/* Show existing files when editing */}
              {editing && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">File Existing</Label>
                  <MaterialFiles materialId={editing.id} />
                </div>
              )}

              <Button onClick={handleSubmit} className="w-full" disabled={saving}>
                {saving ? 'Menyimpan...' : editing ? 'Update' : 'Simpan'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AdminPromoMaterials;
