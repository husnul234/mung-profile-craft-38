import React, { useMemo, useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import {
  useAdminPackages, useAdminPackageItems, useAdminPackageOwners, useAdminPackagePendingGrants,
  useAdminPackageTemplates, useAdminPackageTemplateCounts, useAdminPackageSkillVariants,
  useAdminPackageModules, useAdminPackageModuleCounts,
  slugifyPackage, formatRupiah, youtubeVideoId,
  type PackageProduct, type PackageItem, type PackageItemType, type PackageTemplate, type PackageModule,
  type PackageSkillVariant,
} from '@/hooks/usePackages';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAdminMembersWithEmail, matchMemberQuery } from '@/hooks/useAdminMembersWithEmail';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Package, Plus, Pencil, Trash2, ArrowLeft, ArrowUp, ArrowDown,
  Users, ListOrdered, KeyRound, ExternalLink, Copy, Mail, Clock, CheckCircle2, FolderGit2, Eye, ImagePlus, Loader2, X, Blocks,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const ITEM_TYPES: { value: PackageItemType; label: string }[] = [
  { value: 'ai_skill', label: 'AI Skill' },
  { value: 'file', label: 'File Unduhan' },
  { value: 'link', label: 'Tautan' },
  { value: 'video', label: 'Video' },
  { value: 'text', label: 'Teks Panduan' },
  { value: 'license', label: 'Slot Lisensi' },
];

const emptyPackageForm = {
  title: '', slug: '', description: '', image_url: '',
  price: '0', original_price: '', has_license: false, show_progress: true, is_active: true, order_index: '0',
};

const emptyTemplateForm = {
  title: '', description: '', category: '', download_url: '', preview_url: '', thumbnail_url: '', version: '', is_active: true,
};

const emptyModuleForm = {
  title: '', category: '', description: '', thumbnail_url: '', prompt_content: '',
  preview_url: '', sort_order: '0', is_active: true,
};

const emptyItemForm = {
  item_type: 'ai_skill' as PackageItemType,
  ai_skill_id: '', title: '', description: '', url: '', content: '', step_label: '',
  youtube_url: '',
};

interface VariantDraft {
  id?: string;
  ai_label: string;
  skill_id: string;
  content: string;
  download_url: string;
  is_active: boolean;
}

const AI_LABEL_SUGGESTIONS = ['Gemini', 'Claude', 'ChatGPT', 'Antigravity'];

const AdminPackages = () => {
  const { packagesQuery, createPackage, updatePackage, deletePackage } = useAdminPackages();
  const templateCounts = useAdminPackageTemplateCounts().data || {};
  const moduleCounts = useAdminPackageModuleCounts().data || {};
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pkgDialog, setPkgDialog] = useState(false);
  const [editingPkg, setEditingPkg] = useState<PackageProduct | null>(null);
  const [pkgForm, setPkgForm] = useState(emptyPackageForm);

  const packages = packagesQuery.data || [];
  // Kolom show_progress belum ada = migrasi progres belum dijalankan.
  const progressMigrationMissing =
    packages.length > 0 && packages.every((p) => !('show_progress' in p));
  const selected = packages.find((p) => p.id === selectedId) || null;

  const openCreate = () => {
    setEditingPkg(null);
    setPkgForm(emptyPackageForm);
    setPkgDialog(true);
  };

  const openEdit = (pkg: PackageProduct) => {
    setEditingPkg(pkg);
    setPkgForm({
      title: pkg.title,
      slug: pkg.slug,
      description: pkg.description || '',
      image_url: pkg.image_url || '',
      price: String(pkg.price ?? 0),
      original_price: pkg.original_price ? String(pkg.original_price) : '',
      has_license: pkg.has_license,
      show_progress: pkg.show_progress !== false,
      is_active: pkg.is_active,
      order_index: String(pkg.order_index ?? 0),
    });
    setPkgDialog(true);
  };

  const submitPackage = () => {
    const payload = {
      title: pkgForm.title.trim(),
      slug: slugifyPackage(pkgForm.slug || pkgForm.title),
      description: pkgForm.description.trim() || null,
      image_url: pkgForm.image_url.trim() || null,
      price: Number(pkgForm.price) || 0,
      original_price: pkgForm.original_price ? Number(pkgForm.original_price) : null,
      has_license: pkgForm.has_license,
      show_progress: pkgForm.show_progress,
      is_active: pkgForm.is_active,
      order_index: Number(pkgForm.order_index) || 0,
    };
    if (!payload.title || !payload.slug) return;
    if (editingPkg) {
      updatePackage.mutate({ id: editingPkg.id, ...payload }, { onSuccess: () => setPkgDialog(false) });
    } else {
      createPackage.mutate(payload, {
        onSuccess: (created) => { setPkgDialog(false); setSelectedId(created.id); },
      });
    }
  };

  return (
    <AdminLayout title="Paket Tools AI">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <Package className="w-5 h-5" /> Paket Tools AI
            </h1>
            <p className="text-sm text-muted-foreground">
              Paket berisi skill, file, video, panduan, dan lisensi. Pembeli membukanya di menu Paket Saya.
            </p>
          </div>
          <Button onClick={openCreate}><Plus className="w-4 h-4 mr-1" /> Buat Paket</Button>
        </div>

        {packagesQuery.isLoading && <Skeleton className="h-48 w-full" />}
        {packagesQuery.error && (
          <div className="border rounded-xl p-4 text-sm">
            Gagal memuat paket. Pastikan migrasi <code>create_packages.sql</code> sudah dijalankan di Supabase.
          </div>
        )}
        {progressMigrationMissing && (
          <div className="border border-amber-500/50 bg-amber-500/10 rounded-xl p-4 text-sm">
            Fitur progres Paket Saya belum aktif. Jalankan migrasi{' '}
            <code>create_package_progress.sql</code> di SQL Editor Supabase agar
            pembeli bisa menandai isi paket selesai dan saklar progres tersimpan.
            Sementara ini halaman member tetap tampil tanpa progres.
          </div>
        )}

        {!selected && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <div key={pkg.id} className="border rounded-xl overflow-hidden bg-card">
                {pkg.image_url
                  ? <img src={pkg.image_url} alt={pkg.title} className="h-32 w-full object-cover" />
                  : <div className="h-32 bg-muted flex items-center justify-center"><Package className="w-8 h-8 text-muted-foreground" /></div>}
                <div className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-semibold leading-snug">{pkg.title}</h2>
                    <Badge variant={pkg.is_active ? 'default' : 'secondary'}>
                      {pkg.is_active ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">/paket/{pkg.slug}</p>
                  <p className="text-sm font-medium">
                    {formatRupiah(pkg.price)}
                    {pkg.original_price && pkg.original_price > pkg.price && (
                      <span className="text-muted-foreground line-through ml-2">{formatRupiah(pkg.original_price)}</span>
                    )}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {pkg.has_license && (
                      <Badge variant="outline"><KeyRound className="w-3.5 h-3.5 mr-1" /> Ada Lisensi</Badge>
                    )}
                    {templateCounts[pkg.id] && (
                      <Badge variant="outline">
                        <FolderGit2 className="w-3.5 h-3.5 mr-1" />
                        {templateCounts[pkg.id].active} template aktif
                        {templateCounts[pkg.id].total > templateCounts[pkg.id].active
                          ? ` dari ${templateCounts[pkg.id].total}` : ''}
                      </Badge>
                    )}
                    {moduleCounts[pkg.id] && (
                      <Badge variant="outline">
                        <Blocks className="w-3.5 h-3.5 mr-1" />
                        {moduleCounts[pkg.id].active} modul aktif
                        {moduleCounts[pkg.id].total > moduleCounts[pkg.id].active
                          ? ` dari ${moduleCounts[pkg.id].total}` : ''}
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button size="sm" onClick={() => setSelectedId(pkg.id)}>Kelola Isi & Pemilik</Button>
                    <Button size="sm" variant="outline" onClick={() => openEdit(pkg)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm" variant="outline"
                      onClick={() => {
                        if (confirm(`Hapus paket "${pkg.title}"? Akses semua pemilik ikut terhapus.`)) {
                          deletePackage.mutate(pkg.id);
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                    <Button asChild size="sm" variant="ghost">
                      <a href={`/paket/${pkg.slug}`} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="w-4 h-4 mr-1" /> Halaman Jualan
                      </a>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            {!packagesQuery.isLoading && packages.length === 0 && (
              <div className="border rounded-xl p-8 text-center text-sm text-muted-foreground sm:col-span-2 lg:col-span-3">
                Belum ada paket. Klik Buat Paket untuk membuat paket pertama, misalnya GASPro Web App Builder.
              </div>
            )}
          </div>
        )}

        {selected && (
          <PackageDetail
            pkg={selected}
            onBack={() => setSelectedId(null)}
            onEdit={() => openEdit(selected)}
          />
        )}
      </div>

      <Dialog open={pkgDialog} onOpenChange={setPkgDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPkg ? 'Edit Paket' : 'Buat Paket Baru'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Judul Paket</Label>
              <Input
                value={pkgForm.title}
                onChange={(e) => setPkgForm({ ...pkgForm, title: e.target.value })}
                placeholder="GASPro Web App Builder"
              />
            </div>
            <div className="space-y-1">
              <Label>Slug (alamat halaman jualan)</Label>
              <Input
                value={pkgForm.slug}
                onChange={(e) => setPkgForm({ ...pkgForm, slug: e.target.value })}
                placeholder={slugifyPackage(pkgForm.title) || 'gaspro-web-app-builder'}
              />
              <p className="text-xs text-muted-foreground">pakhusnul.id/paket/{slugifyPackage(pkgForm.slug || pkgForm.title) || '...'}</p>
            </div>
            <div className="space-y-1">
              <Label>Deskripsi</Label>
              <Textarea
                value={pkgForm.description}
                onChange={(e) => setPkgForm({ ...pkgForm, description: e.target.value })}
                placeholder="Ide aplikasi jadi website online dalam 5 langkah..."
                rows={3}
              />
            </div>
            <div className="space-y-1">
              <Label>URL Gambar</Label>
              <Input
                value={pkgForm.image_url}
                onChange={(e) => setPkgForm({ ...pkgForm, image_url: e.target.value })}
                placeholder="https://..."
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Harga (Rp)</Label>
                <Input type="number" value={pkgForm.price}
                  onChange={(e) => setPkgForm({ ...pkgForm, price: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Harga Coret (Rp)</Label>
                <Input type="number" value={pkgForm.original_price}
                  onChange={(e) => setPkgForm({ ...pkgForm, original_price: e.target.value })} />
              </div>
            </div>
            <div className="flex items-center justify-between border rounded-lg p-3">
              <div>
                <p className="text-sm font-medium">Termasuk Kunci Lisensi</p>
                <p className="text-xs text-muted-foreground">Pembeli otomatis mendapat kunci GSP-xxxx untuk ekstensi.</p>
              </div>
              <Switch checked={pkgForm.has_license}
                onCheckedChange={(v) => setPkgForm({ ...pkgForm, has_license: v })} />
            </div>
            <div className="flex items-center justify-between border rounded-lg p-3">
              <div>
                <p className="text-sm font-medium">Tampilkan Progres di Paket Saya</p>
                <p className="text-xs text-muted-foreground">
                  Pembeli bisa menandai isi paket selesai dan melihat bar progres.
                  Matikan untuk paket yang sifatnya murni rak unduhan.
                </p>
              </div>
              <Switch checked={pkgForm.show_progress}
                onCheckedChange={(v) => setPkgForm({ ...pkgForm, show_progress: v })} />
            </div>
            <div className="flex items-center justify-between border rounded-lg p-3">
              <div>
                <p className="text-sm font-medium">Paket Aktif</p>
                <p className="text-xs text-muted-foreground">Nonaktif menyembunyikan halaman jualan dan isi paket.</p>
              </div>
              <Switch checked={pkgForm.is_active}
                onCheckedChange={(v) => setPkgForm({ ...pkgForm, is_active: v })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPkgDialog(false)}>Batal</Button>
            <Button onClick={submitPackage} disabled={!pkgForm.title.trim() || createPackage.isPending || updatePackage.isPending}>
              {editingPkg ? 'Simpan Perubahan' : 'Buat Paket'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

function PackageDetail({ pkg, onBack, onEdit }: { pkg: PackageProduct; onBack: () => void; onEdit: () => void }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-1" /> Semua Paket
        </Button>
        <h2 className="text-lg font-bold min-w-0 break-words">{pkg.title}</h2>
        <Badge variant={pkg.is_active ? 'default' : 'secondary'}>{pkg.is_active ? 'Aktif' : 'Nonaktif'}</Badge>
        <Button size="sm" variant="outline" onClick={onEdit}><Pencil className="w-4 h-4 mr-1" /> Edit Paket</Button>
      </div>

      <Tabs defaultValue="items">
        <TabsList className="flex w-full max-w-full justify-start overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:inline-flex sm:w-auto sm:overflow-visible">
          <TabsTrigger value="items" className="shrink-0"><ListOrdered className="w-4 h-4 mr-1" /> Isi Paket</TabsTrigger>
          <TabsTrigger value="templates" className="shrink-0"><FolderGit2 className="w-4 h-4 mr-1" /> Template & Source Code</TabsTrigger>
          <TabsTrigger value="modules" className="shrink-0"><Blocks className="w-4 h-4 mr-1" /> Library Modul</TabsTrigger>
          <TabsTrigger value="owners" className="shrink-0"><Users className="w-4 h-4 mr-1" /> Pemilik Paket</TabsTrigger>
        </TabsList>
        <TabsContent value="items"><PackageItemsEditor pkg={pkg} /></TabsContent>
        <TabsContent value="templates"><PackageTemplatesEditor pkg={pkg} /></TabsContent>
        <TabsContent value="modules"><PackageModulesEditor pkg={pkg} /></TabsContent>
        <TabsContent value="owners"><PackageOwnersEditor pkg={pkg} /></TabsContent>
      </Tabs>
    </div>
  );
}

function PackageItemsEditor({ pkg }: { pkg: PackageProduct }) {
  const { itemsQuery, createItem, updateItem, deleteItem } = useAdminPackageItems(pkg.id);
  // Picker admin: tampilkan semua skill termasuk draft/nonaktif katalog,
  // karena skill khusus paket memang sengaja tidak dipublikasikan.
  const { data: skills } = useQuery({
    queryKey: ['admin_package_skill_options'],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('ai_skills')
        .select('id, title, is_active, status')
        .order('title');
      if (error) throw error;
      return data as { id: string; title: string; is_active: boolean; status: string }[];
    },
  });
  const [dialog, setDialog] = useState(false);
  const [editing, setEditing] = useState<PackageItem | null>(null);
  const [form, setForm] = useState(emptyItemForm);
  const [variantDrafts, setVariantDrafts] = useState<VariantDraft[]>([]);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const items = itemsQuery.data || [];
  const { variantsQuery, createVariant, updateVariant, deleteVariant } =
    useAdminPackageSkillVariants(items.map((i) => i.id));
  const variantsMigrationMissing = !!variantsQuery.error;
  const youtubeColumnMissing =
    items.length > 0 && items.every((i) => !('youtube_url' in i));

  const openCreate = () => {
    setEditing(null); setForm(emptyItemForm); setVariantDrafts([]); setDialog(true);
  };
  const openEdit = (item: PackageItem) => {
    setEditing(item);
    setForm({
      item_type: item.item_type,
      ai_skill_id: item.ai_skill_id || '',
      title: item.title,
      description: item.description || '',
      url: item.url || '',
      content: item.content || '',
      step_label: item.step_label || '',
      youtube_url: item.youtube_url || '',
    });
    setVariantDrafts(
      (variantsQuery.data || [])
        .filter((v) => v.item_id === item.id)
        .map((v) => ({
          id: v.id,
          ai_label: v.ai_label,
          skill_id: v.skill_id || '',
          content: v.content || '',
          download_url: v.download_url || '',
          is_active: v.is_active,
        })),
    );
    setDialog(true);
  };

  const submit = async () => {
    const youtubeUrl = form.youtube_url.trim();
    if (youtubeUrl && !youtubeVideoId(youtubeUrl)) {
      toast({
        title: 'Link YouTube belum benar',
        description: 'Tempel link video YouTube (watch, youtu.be, shorts, atau embed), atau kosongkan.',
        variant: 'destructive',
      });
      return;
    }
    const drafts = form.item_type === 'ai_skill' ? variantDrafts : [];
    for (const draft of drafts) {
      if (!draft.ai_label.trim()) {
        toast({ title: 'Label AI varian wajib diisi', description: 'Misalnya Gemini, Claude, atau ChatGPT.', variant: 'destructive' });
        return;
      }
      if (!draft.skill_id && !draft.content.trim() && !draft.download_url.trim()) {
        toast({
          title: `Varian ${draft.ai_label} masih kosong`,
          description: 'Pilih AI Skill dari katalog, tempel isi skill, atau isi link unduhan tambahan.',
          variant: 'destructive',
        });
        return;
      }
      if (draft.download_url.trim() && !/^https?:\/\/\S+$/i.test(draft.download_url.trim())) {
        toast({ title: `Link unduhan varian ${draft.ai_label} belum benar`, variant: 'destructive' });
        return;
      }
    }

    const skillTitle = skills?.find((s) => s.id === form.ai_skill_id)?.title;
    const payload = {
      package_id: pkg.id,
      item_type: form.item_type,
      ai_skill_id: form.item_type === 'ai_skill' ? (form.ai_skill_id || null) : null,
      title: form.title.trim() || skillTitle || 'Tanpa Judul',
      description: form.description.trim() || null,
      url: form.url.trim() || null,
      content: form.content.trim() || null,
      step_label: form.step_label.trim() || null,
      youtube_url: youtubeUrl || null,
      order_index: editing ? editing.order_index : items.length,
    };

    setSaving(true);
    try {
      let itemId = editing?.id;
      if (editing) {
        await updateItem.mutateAsync({ id: editing.id, ...payload });
      } else {
        const created = await createItem.mutateAsync(payload);
        itemId = created.id;
      }

      // Sinkronkan varian Skill per AI: hapus yang dibuang, buat/perbarui sisanya.
      if (itemId && form.item_type === 'ai_skill' && !variantsMigrationMissing) {
        const existing = (variantsQuery.data || []).filter((v) => v.item_id === itemId);
        const keptIds = new Set(drafts.map((d) => d.id).filter(Boolean));
        for (const old of existing) {
          if (!keptIds.has(old.id)) await deleteVariant.mutateAsync(old.id);
        }
        for (const [index, draft] of drafts.entries()) {
          const variantPayload = {
            item_id: itemId,
            ai_label: draft.ai_label.trim(),
            skill_id: draft.skill_id || null,
            content: draft.content.trim() || null,
            download_url: draft.download_url.trim() || null,
            sort_order: index,
            is_active: draft.is_active,
          };
          if (draft.id) await updateVariant.mutateAsync({ id: draft.id, ...variantPayload });
          else await createVariant.mutateAsync(variantPayload);
        }
      }
      setDialog(false);
    } catch {
      // Toast error sudah ditampilkan mutation terkait; dialog tetap terbuka.
    } finally {
      setSaving(false);
    }
  };

  const move = (index: number, dir: -1 | 1) => {
    const target = items[index + dir];
    const current = items[index];
    if (!target || !current) return;
    updateItem.mutate({ id: current.id, order_index: target.order_index });
    updateItem.mutate({ id: target.id, order_index: current.order_index });
  };

  return (
    <div className="space-y-3 pt-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Urutan tampil di Paket Saya mengikuti urutan di sini. Beri label langkah, mis. “Langkah 1”.
        </p>
        <Button size="sm" className="self-start shrink-0 sm:self-auto" onClick={openCreate}><Plus className="w-4 h-4 mr-1" /> Tambah Isi</Button>
      </div>

      {(variantsMigrationMissing || youtubeColumnMissing) && (
        <div className="border border-amber-500/50 bg-amber-500/10 rounded-xl p-4 text-sm">
          Fitur video YouTube per materi dan varian Skill per AI belum aktif.
          Jalankan migrasi <code>create_package_video_varian.sql</code> di SQL Editor
          Supabase. Sementara ini isi paket tetap bisa dikelola seperti sebelumnya.
        </div>
      )}
      {itemsQuery.isLoading && <Skeleton className="h-32 w-full" />}
      {items.map((item, i) => (
        <div key={item.id} className="border rounded-xl p-3 flex flex-wrap items-center gap-3 bg-card">
          <div className="flex flex-col">
            <Button size="icon" variant="ghost" className="h-6 w-6" disabled={i === 0} onClick={() => move(i, -1)}>
              <ArrowUp className="w-4 h-4" />
            </Button>
            <Button size="icon" variant="ghost" className="h-6 w-6" disabled={i === items.length - 1} onClick={() => move(i, 1)}>
              <ArrowDown className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {item.step_label && <Badge>{item.step_label}</Badge>}
              <Badge variant="outline">{ITEM_TYPES.find((t) => t.value === item.item_type)?.label}</Badge>
              <span className="font-medium w-full break-words sm:w-auto">{item.title}</span>
              {item.youtube_url && <Badge variant="secondary">Ada Video</Badge>}
              {(variantsQuery.data || []).some((v) => v.item_id === item.id) && (
                <Badge variant="secondary">
                  {(variantsQuery.data || []).filter((v) => v.item_id === item.id).length} varian AI
                </Badge>
              )}
            </div>
            {item.description && <p className="text-xs text-muted-foreground break-words sm:truncate">{item.description}</p>}
          </div>
          <div className="flex items-center gap-2 shrink-0 ml-auto sm:ml-0">
            <Button size="sm" variant="outline" onClick={() => openEdit(item)}><Pencil className="w-4 h-4" /></Button>
            <Button
              size="sm" variant="outline"
              onClick={() => { if (confirm(`Hapus "${item.title}" dari paket?`)) deleteItem.mutate(item.id); }}
            >
              <Trash2 className="w-4 h-4 text-destructive" />
            </Button>
          </div>
        </div>
      ))}
      {!itemsQuery.isLoading && items.length === 0 && (
        <div className="border rounded-xl p-6 text-center text-sm text-muted-foreground">
          Paket ini belum ada isinya. Tambahkan skill pertama sebagai Langkah 1.
        </div>
      )}

      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Isi Paket' : 'Tambah Isi Paket'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Tipe Isi</Label>
                <Select
                  value={form.item_type}
                  onValueChange={(v) => setForm({ ...form, item_type: v as PackageItemType })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ITEM_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Label Langkah</Label>
                <Input value={form.step_label}
                  onChange={(e) => setForm({ ...form, step_label: e.target.value })}
                  placeholder="Langkah 1" />
              </div>
            </div>

            {form.item_type === 'ai_skill' && (
              <div className="space-y-1">
                <Label>Pilih AI Skill</Label>
                <Select value={form.ai_skill_id} onValueChange={(v) => setForm({ ...form, ai_skill_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Pilih skill..." /></SelectTrigger>
                  <SelectContent>
                    {(skills || []).map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.title}{s.is_active ? '' : ' (nonaktif katalog)'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Isi skill diambil dari menu AI Skills. Pembeli mengunduhnya sebagai file .md.
                  Skill khusus paket boleh tetap nonaktif di katalog agar isinya tidak terbaca publik.
                </p>
              </div>
            )}

            <div className="space-y-1">
              <Label>Judul Tampil</Label>
              <Input value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Skill Spesifikasi Web" />
            </div>
            <div className="space-y-1">
              <Label>Deskripsi Singkat</Label>
              <Textarea value={form.description} rows={2}
                onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>

            {(form.item_type === 'file' || form.item_type === 'link' || form.item_type === 'video'
              || form.item_type === 'ai_skill' || form.item_type === 'text') && (
              <div className="space-y-1">
                <Label>{form.item_type === 'ai_skill' || form.item_type === 'text'
                  ? 'Link Unduhan Tambahan (opsional, mis. zip di Google Drive)'
                  : 'URL'}</Label>
                <Input value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                  placeholder="https://drive.google.com/..." />
                {(form.item_type === 'ai_skill' || form.item_type === 'text') && (
                  <p className="text-xs text-muted-foreground">
                    Bila diisi, pembeli mendapat tombol Unduh File Tambahan di item ini.
                  </p>
                )}
              </div>
            )}

            {form.item_type === 'ai_skill' && (
              <div className="space-y-1">
                <Label>Isi Skill Tempel Langsung (opsional, teks / markdown)</Label>
                <Textarea value={form.content} rows={8}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Tempel isi file .md skill di sini bila tidak memakai menu AI Skills..." />
                <p className="text-xs text-muted-foreground">
                  Bila diisi, teks ini yang diunduh/disalin pembeli, menggantikan isi dari AI Skills.
                  Kosongkan bila memakai pilihan AI Skill di atas.
                </p>
              </div>
            )}

            {(form.item_type === 'text' || form.item_type === 'license') && (
              <div className="space-y-1">
                <Label>{form.item_type === 'license' ? 'Petunjuk Aktivasi' : 'Isi Panduan'}</Label>
                <Textarea value={form.content} rows={6}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder={form.item_type === 'license'
                    ? 'Cara memasang ekstensi dan menempel kunci lisensi...'
                    : 'Tulis panduan langkah demi langkah di sini...'} />
              </div>
            )}
            <div className="space-y-1">
              <Label>Video YouTube Pendamping (opsional)</Label>
              <Input value={form.youtube_url}
                onChange={(e) => setForm({ ...form, youtube_url: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=..." />
              <p className="text-xs text-muted-foreground">
                Bila diisi, video tampil sebagai pemutar di materi ini untuk member.
                Kosongkan bila tidak ada video.
                {youtubeColumnMissing ? ' Jalankan migrasi create_package_video_varian.sql dulu agar tersimpan.' : ''}
              </p>
            </div>

            {form.item_type === 'ai_skill' && (
              <div className="space-y-2 border rounded-xl p-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">Varian Skill per AI</p>
                    <p className="text-xs text-muted-foreground">
                      Skill yang sama untuk AI berbeda, mis. Gemini, Claude, ChatGPT.
                      Member memilih versi sesuai AI favoritnya. Kosongkan bila cukup satu versi di atas.
                    </p>
                  </div>
                  <Button
                    type="button" size="sm" variant="outline" className="shrink-0"
                    disabled={variantsMigrationMissing}
                    onClick={() => setVariantDrafts((prev) => [...prev, {
                      ai_label: '', skill_id: '', content: '', download_url: '', is_active: true,
                    }])}
                  >
                    <Plus className="w-4 h-4 mr-1" /> Tambah Varian
                  </Button>
                </div>
                {variantsMigrationMissing && (
                  <p className="text-xs text-amber-600 dark:text-amber-400">
                    Jalankan migrasi create_package_video_varian.sql di Supabase untuk mengaktifkan varian.
                  </p>
                )}
                <datalist id="ai-label-suggestions">
                  {AI_LABEL_SUGGESTIONS.map((label) => <option key={label} value={label} />)}
                </datalist>
                {variantDrafts.map((draft, index) => (
                  <details key={draft.id || `baru-${index}`} className="border rounded-lg p-3 space-y-3" open={!draft.id}>
                    <summary className="cursor-pointer text-sm font-medium">
                      Varian {draft.ai_label.trim() || index + 1}
                      {draft.is_active ? '' : ' (nonaktif)'}
                    </summary>
                    <div className="space-y-3 pt-1">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <Label>Label AI</Label>
                          <Input
                            value={draft.ai_label}
                            list="ai-label-suggestions"
                            placeholder="Gemini / Claude / ChatGPT"
                            onChange={(e) => setVariantDrafts((prev) =>
                              prev.map((d, i) => i === index ? { ...d, ai_label: e.target.value } : d))}
                          />
                        </div>
                        <div className="flex items-end justify-between gap-2 pb-1">
                          <span className="text-sm">Aktif</span>
                          <Switch
                            checked={draft.is_active}
                            onCheckedChange={(v) => setVariantDrafts((prev) =>
                              prev.map((d, i) => i === index ? { ...d, is_active: v } : d))}
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label>Pilih AI Skill dari Katalog (opsional)</Label>
                        <Select
                          value={draft.skill_id || '__none__'}
                          onValueChange={(v) => setVariantDrafts((prev) =>
                            prev.map((d, i) => i === index ? { ...d, skill_id: v === '__none__' ? '' : v } : d))}
                        >
                          <SelectTrigger><SelectValue placeholder="Tidak memakai katalog" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="__none__">Tidak memakai katalog</SelectItem>
                            {(skills || []).map((skill) => (
                              <SelectItem key={skill.id} value={skill.id}>
                                {skill.title}{skill.is_active ? '' : ' (nonaktif katalog)'}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label>Isi Skill Tempel Langsung (opsional)</Label>
                        <Textarea
                          value={draft.content} rows={5}
                          placeholder="Tempel isi skill versi AI ini..."
                          onChange={(e) => setVariantDrafts((prev) =>
                            prev.map((d, i) => i === index ? { ...d, content: e.target.value } : d))}
                        />
                        <p className="text-xs text-muted-foreground">
                          Bila diisi, teks ini yang diunduh/disalin member untuk varian ini.
                        </p>
                      </div>
                      <div className="space-y-1">
                        <Label>Link Unduhan Tambahan (opsional)</Label>
                        <Input
                          value={draft.download_url}
                          placeholder="https://drive.google.com/..."
                          onChange={(e) => setVariantDrafts((prev) =>
                            prev.map((d, i) => i === index ? { ...d, download_url: e.target.value } : d))}
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button type="button" size="sm" variant="outline" disabled={index === 0}
                          onClick={() => setVariantDrafts((prev) => {
                            const next = [...prev];
                            [next[index - 1], next[index]] = [next[index], next[index - 1]];
                            return next;
                          })}>
                          <ArrowUp className="w-4 h-4 mr-1" /> Naik
                        </Button>
                        <Button type="button" size="sm" variant="outline" disabled={index === variantDrafts.length - 1}
                          onClick={() => setVariantDrafts((prev) => {
                            const next = [...prev];
                            [next[index + 1], next[index]] = [next[index], next[index + 1]];
                            return next;
                          })}>
                          <ArrowDown className="w-4 h-4 mr-1" /> Turun
                        </Button>
                        <Button type="button" size="sm" variant="outline"
                          onClick={() => {
                            if (confirm(`Hapus varian ${draft.ai_label || index + 1}?`)) {
                              setVariantDrafts((prev) => prev.filter((_, i) => i !== index));
                            }
                          }}>
                          <Trash2 className="w-4 h-4 mr-1 text-destructive" /> Hapus Varian
                        </Button>
                      </div>
                    </div>
                  </details>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(false)}>Batal</Button>
            <Button onClick={submit} disabled={saving || createItem.isPending || updateItem.isPending}>
              {saving ? 'Menyimpan...' : editing ? 'Simpan' : 'Tambah'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PackageTemplatesEditor({ pkg }: { pkg: PackageProduct }) {
  const { templatesQuery, createTemplate, updateTemplate, deleteTemplate } =
    useAdminPackageTemplates(pkg.id);
  const { toast } = useToast();
  const [dialog, setDialog] = useState(false);
  const [editing, setEditing] = useState<PackageTemplate | null>(null);
  const [form, setForm] = useState(emptyTemplateForm);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const templates = templatesQuery.data || [];
  const activeCount = templates.filter((t) => t.is_active).length;

  const openCreate = () => { setEditing(null); setForm(emptyTemplateForm); setDialog(true); };
  const openEdit = (tpl: PackageTemplate) => {
    setEditing(tpl);
    setForm({
      title: tpl.title,
      description: tpl.description || '',
      category: tpl.category || '',
      download_url: tpl.download_url,
      preview_url: tpl.preview_url || '',
      thumbnail_url: tpl.thumbnail_url || '',
      version: tpl.version || '',
      is_active: tpl.is_active,
    });
    setDialog(true);
  };

  const uploadThumbnail = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast({ title: 'File harus berupa gambar', description: 'Pakai JPG, PNG, atau WebP. Ukuran ideal 1280x720.', variant: 'destructive' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'Gambar terlalu besar', description: 'Ukuran maksimal 5MB. Ideal 1280x720.', variant: 'destructive' });
      return;
    }
    setUploadingThumb(true);
    try {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      const filePath = `package-template-thumbnails/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from('lms-media').upload(filePath, file);
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from('lms-media').getPublicUrl(filePath);
      setForm((f) => ({ ...f, thumbnail_url: publicUrl }));
      toast({ title: 'Thumbnail terunggah' });
    } catch (e: any) {
      toast({ title: 'Gagal mengunggah thumbnail', description: e.message, variant: 'destructive' });
    } finally { setUploadingThumb(false); }
  };

  const validUrl = (value: string) => /^https?:\/\/\S+$/i.test(value.trim());

  const submit = () => {
    if (!form.title.trim()) {
      toast({ title: 'Judul template wajib diisi', variant: 'destructive' });
      return;
    }
    if (!validUrl(form.download_url)) {
      toast({
        title: 'Link unduhan belum benar',
        description: 'Tempel link lengkap diawali https://, misalnya link Google Drive atau GitHub.',
        variant: 'destructive',
      });
      return;
    }
    if (form.thumbnail_url.trim() && !validUrl(form.thumbnail_url)) {
      toast({ title: 'URL thumbnail belum benar', description: 'Unggah gambar atau tempel URL gambar lengkap diawali https://.', variant: 'destructive' });
      return;
    }
    if (form.preview_url.trim() && !validUrl(form.preview_url)) {
      toast({ title: 'Link preview belum benar', description: 'Kosongkan saja bila tidak ada demo.', variant: 'destructive' });
      return;
    }
    const payload = {
      package_id: pkg.id,
      title: form.title.trim(),
      description: form.description.trim() || null,
      category: form.category.trim() || null,
      download_url: form.download_url.trim(),
      preview_url: form.preview_url.trim() || null,
      thumbnail_url: form.thumbnail_url.trim() || null,
      version: form.version.trim() || null,
      is_active: form.is_active,
      sort_order: editing ? editing.sort_order : templates.length,
    };
    if (editing) {
      updateTemplate.mutate({ id: editing.id, ...payload }, { onSuccess: () => setDialog(false) });
    } else {
      createTemplate.mutate(payload, { onSuccess: () => setDialog(false) });
    }
  };

  const move = (index: number, dir: -1 | 1) => {
    const target = templates[index + dir];
    const current = templates[index];
    if (!target || !current) return;
    updateTemplate.mutate({ id: current.id, sort_order: target.sort_order });
    updateTemplate.mutate({ id: target.id, sort_order: current.sort_order });
  };

  return (
    <div className="space-y-3 pt-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Bonus template/source code siap pakai untuk pemilik paket ini
          {templates.length > 0 ? ` — ${activeCount} aktif dari ${templates.length} template` : ''}.
          Template tampil di kelompok Bonus Template Paket Saya, di luar progres langkah utama.
        </p>
        <Button size="sm" className="self-start shrink-0 sm:self-auto" onClick={openCreate}><Plus className="w-4 h-4 mr-1" /> Tambah Template</Button>
      </div>

      {templatesQuery.error && (
        <div className="border border-amber-500/50 bg-amber-500/10 rounded-xl p-4 text-sm">
          Fitur template bonus belum aktif. Jalankan migrasi{' '}
          <code>create_package_templates.sql</code> di SQL Editor Supabase, lalu muat ulang
          halaman ini. Sementara ini Paket Saya member tetap tampil tanpa bagian template.
        </div>
      )}
      {templatesQuery.isLoading && <Skeleton className="h-32 w-full" />}

      {templates.map((tpl, i) => (
        <div key={tpl.id} className="border rounded-xl p-3 flex flex-wrap items-center gap-3 bg-card">
          <div className="flex flex-col">
            <Button size="icon" variant="ghost" className="h-6 w-6" disabled={i === 0} onClick={() => move(i, -1)}>
              <ArrowUp className="w-4 h-4" />
            </Button>
            <Button size="icon" variant="ghost" className="h-6 w-6" disabled={i === templates.length - 1} onClick={() => move(i, 1)}>
              <ArrowDown className="w-4 h-4" />
            </Button>
          </div>
          {tpl.thumbnail_url ? (
            <img src={tpl.thumbnail_url} alt="" className="w-24 aspect-video object-cover rounded-lg shrink-0 hidden sm:block" />
          ) : (
            <div className="w-24 aspect-video rounded-lg shrink-0 hidden sm:flex items-center justify-center bg-gradient-to-br from-primary/25 to-accent/20">
              <FolderGit2 className="w-6 h-6 text-primary" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <FolderGit2 className="w-4 h-4 text-primary shrink-0" />
              <span className="font-medium w-full break-words sm:w-auto">{tpl.title}</span>
              {tpl.category && <Badge variant="outline">{tpl.category}</Badge>}
              {tpl.version && <Badge variant="secondary">{tpl.version}</Badge>}
              <Badge variant={tpl.is_active ? 'default' : 'secondary'}>
                {tpl.is_active ? 'Aktif' : 'Nonaktif'}
              </Badge>
            </div>
            {tpl.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{tpl.description}</p>}
            <div className="flex flex-wrap gap-3 mt-1 text-xs">
              <a href={tpl.download_url} target="_blank" rel="noopener noreferrer"
                className="text-primary underline underline-offset-2 break-all">Link unduhan</a>
              {tpl.preview_url && (
                <a href={tpl.preview_url} target="_blank" rel="noopener noreferrer"
                  className="text-primary underline underline-offset-2">Preview/demo</a>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 ml-auto sm:ml-0">
            <Switch
              checked={tpl.is_active}
              aria-label={tpl.is_active ? 'Nonaktifkan template' : 'Aktifkan template'}
              onCheckedChange={(v) => updateTemplate.mutate({ id: tpl.id, is_active: v })}
            />
            <Button size="sm" variant="outline" onClick={() => openEdit(tpl)}><Pencil className="w-4 h-4" /></Button>
            <Button
              size="sm" variant="outline"
              onClick={() => {
                if (confirm(`Hapus template "${tpl.title}"? Member tidak bisa lagi mengunduhnya dari paket ini.`)) {
                  deleteTemplate.mutate(tpl.id);
                }
              }}
            >
              <Trash2 className="w-4 h-4 text-destructive" />
            </Button>
          </div>
        </div>
      ))}

      {!templatesQuery.isLoading && !templatesQuery.error && templates.length === 0 && (
        <div className="border rounded-xl p-6 text-center text-sm text-muted-foreground">
          Belum ada template bonus untuk paket ini. Klik Tambah Template untuk menaruh
          source code siap pakai pertama, misalnya aplikasi kasir.
        </div>
      )}

      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Template' : 'Tambah Template / Source Code'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Judul Template</Label>
              <Input value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Source Code Kasir Kopi & Angkringan" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Kategori</Label>
                <Input value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="Kasir / Stok / Presensi" />
              </div>
              <div className="space-y-1">
                <Label>Versi (opsional)</Label>
                <Input value={form.version}
                  onChange={(e) => setForm({ ...form, version: e.target.value })}
                  placeholder="v1.0" />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Deskripsi Singkat</Label>
              <Textarea value={form.description} rows={3}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Isi template, fitur utama, dan cara memakainya secara ringkas..." />
            </div>
            <div className="space-y-2">
              <Label>Thumbnail (opsional, ideal 1280x720)</Label>
              {form.thumbnail_url && (
                <div className="relative">
                  <img src={form.thumbnail_url} alt="Pratinjau thumbnail"
                    className="w-full aspect-video object-cover rounded-lg border" />
                  <Button type="button" size="icon" variant="secondary"
                    className="absolute top-2 right-2 h-8 w-8"
                    aria-label="Hapus thumbnail"
                    onClick={() => setForm({ ...form, thumbnail_url: '' })}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-2">
                <label className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-md border px-4 text-sm font-medium hover:bg-accent">
                  {uploadingThumb ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
                  {uploadingThumb ? 'Mengunggah...' : form.thumbnail_url ? 'Ganti Gambar' : 'Unggah Gambar'}
                  <input type="file" accept="image/*" className="hidden" disabled={uploadingThumb}
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadThumbnail(f); e.target.value = ''; }} />
                </label>
                <Input value={form.thumbnail_url}
                  onChange={(e) => setForm({ ...form, thumbnail_url: e.target.value })}
                  placeholder="atau tempel URL gambar https://..." />
              </div>
              <p className="text-xs text-muted-foreground">
                Tampil 16:9 di kartu member. Tanpa thumbnail, kartu memakai placeholder rapi.
              </p>
            </div>
            <div className="space-y-1">
              <Label>Link Unduhan</Label>
              <Input value={form.download_url}
                onChange={(e) => setForm({ ...form, download_url: e.target.value })}
                placeholder="https://drive.google.com/... atau https://github.com/..." />
              <p className="text-xs text-muted-foreground">
                Link file zip/source code di Google Drive, GitHub, atau hosting file lain.
                Hanya pemilik paket yang bisa melihat link ini.
              </p>
            </div>
            <div className="space-y-1">
              <Label>Link Preview / Demo (opsional)</Label>
              <Input value={form.preview_url}
                onChange={(e) => setForm({ ...form, preview_url: e.target.value })}
                placeholder="https://contoh-aplikasi.pages.dev" />
            </div>
            <div className="flex items-center justify-between border rounded-lg p-3">
              <div>
                <p className="text-sm font-medium">Template Aktif</p>
                <p className="text-xs text-muted-foreground">
                  Nonaktif menyembunyikan template dari Paket Saya tanpa menghapusnya.
                </p>
              </div>
              <Switch checked={form.is_active}
                onCheckedChange={(v) => setForm({ ...form, is_active: v })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(false)}>Batal</Button>
            <Button onClick={submit} disabled={createTemplate.isPending || updateTemplate.isPending}>
              {editing ? 'Simpan' : 'Tambah Template'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}


function PackageModulesEditor({ pkg }: { pkg: PackageProduct }) {
  const { modulesQuery, createModule, updateModule, deleteModule } =
    useAdminPackageModules(pkg.id);
  const { toast } = useToast();
  const [dialog, setDialog] = useState(false);
  const [editing, setEditing] = useState<PackageModule | null>(null);
  const [form, setForm] = useState(emptyModuleForm);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const modules = modulesQuery.data || [];
  const activeCount = modules.filter((m) => m.is_active).length;
  const categories = Array.from(
    new Set(modules.map((m) => m.category).filter(Boolean) as string[]),
  ).sort((a, b) => a.localeCompare(b));

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyModuleForm, sort_order: String(modules.length) });
    setDialog(true);
  };
  const openEdit = (mod: PackageModule) => {
    setEditing(mod);
    setForm({
      title: mod.title,
      category: mod.category || '',
      description: mod.description || '',
      thumbnail_url: mod.thumbnail_url || '',
      prompt_content: mod.prompt_content,
      preview_url: mod.preview_url || '',
      sort_order: String(mod.sort_order ?? 0),
      is_active: mod.is_active,
    });
    setDialog(true);
  };

  const uploadThumbnail = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast({ title: 'File harus berupa gambar', description: 'Pakai JPG, PNG, atau WebP. Ukuran ideal 1280x720.', variant: 'destructive' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'Gambar terlalu besar', description: 'Ukuran maksimal 5MB. Ideal 1280x720.', variant: 'destructive' });
      return;
    }
    setUploadingThumb(true);
    try {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      const filePath = `package-module-thumbnails/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from('lms-media').upload(filePath, file);
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from('lms-media').getPublicUrl(filePath);
      setForm((f) => ({ ...f, thumbnail_url: publicUrl }));
      toast({ title: 'Thumbnail terunggah' });
    } catch (e: any) {
      toast({ title: 'Gagal mengunggah thumbnail', description: e.message, variant: 'destructive' });
    } finally { setUploadingThumb(false); }
  };

  const validUrl = (value: string) => /^https?:\/\/\S+$/i.test(value.trim());

  const submit = () => {
    if (!form.title.trim()) {
      toast({ title: 'Judul modul wajib diisi', variant: 'destructive' });
      return;
    }
    if (!form.prompt_content.trim()) {
      toast({
        title: 'Prompt modul wajib diisi',
        description: 'Tempel prompt lengkap yang akan disalin member ke AI agent.',
        variant: 'destructive',
      });
      return;
    }
    if (form.thumbnail_url.trim() && !validUrl(form.thumbnail_url)) {
      toast({ title: 'URL thumbnail belum benar', description: 'Unggah gambar atau tempel URL gambar lengkap diawali https://.', variant: 'destructive' });
      return;
    }
    if (form.preview_url.trim() && !validUrl(form.preview_url)) {
      toast({ title: 'Link preview belum benar', description: 'Kosongkan saja bila tidak ada demo.', variant: 'destructive' });
      return;
    }
    const payload = {
      package_id: pkg.id,
      title: form.title.trim(),
      category: form.category.trim() || null,
      description: form.description.trim() || null,
      thumbnail_url: form.thumbnail_url.trim() || null,
      prompt_content: form.prompt_content.trim(),
      preview_url: form.preview_url.trim() || null,
      sort_order: Number(form.sort_order) || 0,
      is_active: form.is_active,
    };
    if (editing) {
      updateModule.mutate({ id: editing.id, ...payload }, { onSuccess: () => setDialog(false) });
    } else {
      createModule.mutate(payload, { onSuccess: () => setDialog(false) });
    }
  };

  const move = (index: number, dir: -1 | 1) => {
    const target = modules[index + dir];
    const current = modules[index];
    if (!target || !current) return;
    updateModule.mutate({ id: current.id, sort_order: target.sort_order });
    updateModule.mutate({ id: target.id, sort_order: current.sort_order });
  };

  return (
    <div className="space-y-3 pt-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Library modul siap pasang untuk pemilik paket ini
          {modules.length > 0 ? ` — ${activeCount} aktif dari ${modules.length} modul` : ''}.
          Member menyalin prompt satu modul atau menggabungkan beberapa modul lewat
          keranjang. Tampil di kelompok Library Modul Paket Saya, di luar progres
          langkah utama. Prompt hanya terbaca pemilik paket, bukan publik.
        </p>
        <Button size="sm" className="self-start shrink-0 sm:self-auto" onClick={openCreate}><Plus className="w-4 h-4 mr-1" /> Tambah Modul</Button>
      </div>

      {modulesQuery.error && (
        <div className="border border-amber-500/50 bg-amber-500/10 rounded-xl p-4 text-sm">
          Fitur library modul belum aktif. Jalankan migrasi{' '}
          <code>create_package_modules.sql</code> di SQL Editor Supabase, lalu muat ulang
          halaman ini. Sementara ini Paket Saya member tetap tampil tanpa bagian library modul.
        </div>
      )}
      {modulesQuery.isLoading && <Skeleton className="h-32 w-full" />}

      {modules.map((mod, i) => (
        <div key={mod.id} className="border rounded-xl p-3 flex flex-wrap items-center gap-3 bg-card">
          <div className="flex flex-col">
            <Button size="icon" variant="ghost" className="h-6 w-6" disabled={i === 0} onClick={() => move(i, -1)}>
              <ArrowUp className="w-4 h-4" />
            </Button>
            <Button size="icon" variant="ghost" className="h-6 w-6" disabled={i === modules.length - 1} onClick={() => move(i, 1)}>
              <ArrowDown className="w-4 h-4" />
            </Button>
          </div>
          {mod.thumbnail_url ? (
            <img src={mod.thumbnail_url} alt="" className="w-24 aspect-video object-cover rounded-lg shrink-0 hidden sm:block" />
          ) : (
            <div className="w-24 aspect-video rounded-lg shrink-0 hidden sm:flex items-center justify-center bg-gradient-to-br from-primary/25 to-accent/20">
              <Blocks className="w-6 h-6 text-primary" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Blocks className="w-4 h-4 text-primary shrink-0" />
              <span className="font-medium w-full break-words sm:w-auto">{mod.title}</span>
              {mod.category && <Badge variant="outline">{mod.category}</Badge>}
              <Badge variant={mod.is_active ? 'default' : 'secondary'}>
                {mod.is_active ? 'Aktif' : 'Nonaktif'}
              </Badge>
            </div>
            {mod.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{mod.description}</p>}
            <div className="flex flex-wrap gap-3 mt-1 text-xs text-muted-foreground">
              <span>Urutan {mod.sort_order} · Prompt {mod.prompt_content.length.toLocaleString('id-ID')} karakter</span>
              {mod.preview_url && (
                <a href={mod.preview_url} target="_blank" rel="noopener noreferrer"
                  className="text-primary underline underline-offset-2">Preview/demo</a>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 ml-auto sm:ml-0">
            <Switch
              checked={mod.is_active}
              aria-label={mod.is_active ? 'Nonaktifkan modul' : 'Aktifkan modul'}
              onCheckedChange={(v) => updateModule.mutate({ id: mod.id, is_active: v })}
            />
            <Button size="sm" variant="outline" onClick={() => openEdit(mod)}><Pencil className="w-4 h-4" /></Button>
            <Button
              size="sm" variant="outline"
              onClick={() => {
                if (confirm(`Hapus modul "${mod.title}"? Member tidak bisa lagi menyalin promptnya dari paket ini.`)) {
                  deleteModule.mutate(mod.id);
                }
              }}
            >
              <Trash2 className="w-4 h-4 text-destructive" />
            </Button>
          </div>
        </div>
      ))}

      {!modulesQuery.isLoading && !modulesQuery.error && modules.length === 0 && (
        <div className="border rounded-xl p-6 text-center text-sm text-muted-foreground">
          Belum ada modul library untuk paket ini. Klik Tambah Modul untuk menaruh
          modul siap pasang pertama, misalnya tabel cari, filter, dan pagination.
        </div>
      )}

      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Modul' : 'Tambah Modul Library'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Judul Modul</Label>
              <Input value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Tabel Cari, Filter, Urut & Pagination" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Kategori</Label>
                <Input value={form.category} list="package-module-categories"
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="Data / Form / Dashboard" />
                <datalist id="package-module-categories">
                  {categories.map((cat) => <option key={cat} value={cat} />)}
                </datalist>
              </div>
              <div className="space-y-1">
                <Label>Urutan Tampil</Label>
                <Input type="number" value={form.sort_order}
                  onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Deskripsi Singkat</Label>
              <Textarea value={form.description} rows={3}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Fungsi modul, prasyarat, dan cara memakainya secara ringkas..." />
            </div>
            <div className="space-y-2">
              <Label>Thumbnail (opsional, ideal 1280x720)</Label>
              {form.thumbnail_url && (
                <div className="relative">
                  <img src={form.thumbnail_url} alt="Pratinjau thumbnail"
                    className="w-full aspect-video object-cover rounded-lg border" />
                  <Button type="button" size="icon" variant="secondary"
                    className="absolute top-2 right-2 h-8 w-8"
                    aria-label="Hapus thumbnail"
                    onClick={() => setForm({ ...form, thumbnail_url: '' })}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-2">
                <label className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-md border px-4 text-sm font-medium hover:bg-accent">
                  {uploadingThumb ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
                  {uploadingThumb ? 'Mengunggah...' : form.thumbnail_url ? 'Ganti Gambar' : 'Unggah Gambar'}
                  <input type="file" accept="image/*" className="hidden" disabled={uploadingThumb}
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadThumbnail(f); e.target.value = ''; }} />
                </label>
                <Input value={form.thumbnail_url}
                  onChange={(e) => setForm({ ...form, thumbnail_url: e.target.value })}
                  placeholder="atau tempel URL gambar https://..." />
              </div>
              <p className="text-xs text-muted-foreground">
                Tampil 16:9 di kartu member. Tanpa thumbnail, kartu memakai placeholder rapi.
              </p>
            </div>
            <div className="space-y-1">
              <Label>Prompt Modul</Label>
              <Textarea value={form.prompt_content} rows={10}
                className="font-mono text-xs leading-relaxed"
                onChange={(e) => setForm({ ...form, prompt_content: e.target.value })}
                placeholder="Pasang Modul Library ... ke aplikasi boilerplate ini. ..." />
              <p className="text-xs text-muted-foreground">
                Prompt lengkap yang disalin member ke AI agent. Hanya pemilik paket
                yang bisa membacanya, bukan publik.
                {form.prompt_content.trim()
                  ? ` ${form.prompt_content.trim().length.toLocaleString('id-ID')} karakter.`
                  : ''}
              </p>
            </div>
            <div className="space-y-1">
              <Label>Link Preview / Demo (opsional)</Label>
              <Input value={form.preview_url}
                onChange={(e) => setForm({ ...form, preview_url: e.target.value })}
                placeholder="https://contoh-aplikasi.pages.dev" />
            </div>
            <div className="flex items-center justify-between border rounded-lg p-3">
              <div>
                <p className="text-sm font-medium">Modul Aktif</p>
                <p className="text-xs text-muted-foreground">
                  Nonaktif menyembunyikan modul dari Paket Saya tanpa menghapusnya.
                </p>
              </div>
              <Switch checked={form.is_active}
                onCheckedChange={(v) => setForm({ ...form, is_active: v })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(false)}>Batal</Button>
            <Button onClick={submit} disabled={createModule.isPending || updateModule.isPending}>
              {editing ? 'Simpan' : 'Tambah Modul'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PackageOwnersEditor({ pkg }: { pkg: PackageProduct }) {
  const { ownersQuery, grantAccess, revokeAccess } = useAdminPackageOwners(pkg.id);
  const { pendingQuery, addPendingGrants, deletePendingGrant } = useAdminPackagePendingGrants(pkg.id);
  const [pendingEmails, setPendingEmails] = useState('');
  const { data: members } = useAdminMembersWithEmail();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [selectedMember, setSelectedMember] = useState('');

  const owners = ownersQuery.data || [];
  const ownerUserIds = useMemo(() => new Set(owners.map((o) => o.user_id)), [owners]);
  const candidates = useMemo(
    () => (members || [])
      .filter((m) => !ownerUserIds.has(m.user_id))
      .filter((m) => !search || matchMemberQuery(m, search))
      .slice(0, 50),
    [members, ownerUserIds, search],
  );

  const pendingGrants = pendingQuery.data || [];

  const addPending = () => {
    const raw = pendingEmails.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean);
    const unique = Array.from(new Set(raw));
    const valid = unique.filter((e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e));
    const invalid = unique.length - valid.length;
    if (valid.length === 0) {
      toast({ title: 'Tidak ada email valid', description: 'Periksa lagi format emailnya.', variant: 'destructive' });
      return;
    }
    addPendingGrants.mutate(valid, {
      onSuccess: ({ added, skipped }) => {
        setPendingEmails('');
        toast({
          title: 'Akses pending ditambahkan',
          description: `${added} email ditambah${skipped ? `, ${skipped} dilewati (sudah ada)` : ''}${invalid ? `, ${invalid} format tidak valid` : ''}.`,
        });
      },
    });
  };

  const grant = () => {
    const member = (members || []).find((m) => m.member_id === selectedMember);
    if (!member) return;
    grantAccess.mutate(
      { package_id: pkg.id, user_id: member.user_id, member_profile_id: member.member_id },
      { onSuccess: () => { setSelectedMember(''); setSearch(''); } },
    );
  };

  return (
    <div className="space-y-4 pt-2">
      <div className="border rounded-xl p-4 space-y-3 bg-card">
        <h3 className="font-medium">Beri Akses Manual</h3>
        <p className="text-xs text-muted-foreground">
          Untuk pembeli dari luar checkout pakhusnul.id, misalnya Lynk. Pembeli lewat checkout
          otomatis mendapat akses saat pembayaran lunas.
        </p>
        <Input placeholder="Cari nama, email, atau WhatsApp member..."
          value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="flex flex-col sm:flex-row gap-2">
          <Select value={selectedMember} onValueChange={setSelectedMember}>
            <SelectTrigger className="flex-1"><SelectValue placeholder="Pilih member..." /></SelectTrigger>
            <SelectContent>
              {candidates.map((m) => (
                <SelectItem key={m.member_id} value={m.member_id}>
                  {m.full_name || 'Tanpa nama'} — {m.email || m.whatsapp || ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={grant} disabled={!selectedMember || grantAccess.isPending}>
            Beri Akses
          </Button>
        </div>
      </div>

      <div className="border rounded-xl p-4 space-y-3 bg-card">
        <h3 className="font-medium flex items-center gap-2">
          <Mail className="w-4 h-4" /> Beri Akses via Email (Belum Jadi Member)
        </h3>
        <p className="text-xs text-muted-foreground">
          Untuk pembeli dari Lynk atau checkout yang belum punya akun. Tambahkan emailnya di sini;
          akses terbuka otomatis saat email tersebut daftar/login lalu membuka menu Paket Saya,
          lengkap dengan kunci lisensinya. Satu email per baris, atau pisahkan dengan koma.
        </p>
        <Textarea
          placeholder={'pembeli1@email.com\npembeli2@email.com'}
          rows={3}
          value={pendingEmails}
          onChange={(e) => setPendingEmails(e.target.value)}
        />
        <Button onClick={addPending} disabled={!pendingEmails.trim() || addPendingGrants.isPending}>
          Tambah Akses Pending
        </Button>

        {pendingQuery.error && (
          <p className="text-xs text-destructive">
            Gagal memuat akses pending. Pastikan migrasi create_package_pending_grants.sql sudah dijalankan di Supabase.
          </p>
        )}
        {pendingQuery.isLoading && <Skeleton className="h-16 w-full" />}
        <div className="space-y-2">
          {pendingGrants.map((grantRow) => (
            <div key={grantRow.id} className="border rounded-xl p-3 flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-[200px]">
                <p className="font-medium text-sm">{grantRow.email}</p>
                <p className="text-xs text-muted-foreground">
                  sumber: {grantRow.source === 'order' ? 'order checkout' : 'manual'} ·
                  ditambah {new Date(grantRow.created_at).toLocaleDateString('id-ID')}
                  {grantRow.claimed_at && ` · diklaim ${new Date(grantRow.claimed_at).toLocaleDateString('id-ID')}`}
                </p>
              </div>
              {grantRow.claimed_at ? (
                <Badge variant="secondary"><CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Sudah Diklaim</Badge>
              ) : (
                <>
                  <Badge variant="outline"><Clock className="w-3.5 h-3.5 mr-1" /> Menunggu</Badge>
                  <Button
                    size="sm" variant="outline"
                    onClick={() => {
                      if (confirm(`Hapus akses pending untuk ${grantRow.email}?`)) {
                        deletePendingGrant.mutate(grantRow.id);
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </>
              )}
            </div>
          ))}
          {!pendingQuery.isLoading && !pendingQuery.error && pendingGrants.length === 0 && (
            <p className="text-xs text-muted-foreground">Belum ada akses pending untuk paket ini.</p>
          )}
        </div>
      </div>

      {ownersQuery.isLoading && <Skeleton className="h-32 w-full" />}
      <div className="space-y-2">
        {owners.map((owner) => (
          <div key={owner.id} className="border rounded-xl p-3 flex flex-wrap items-center gap-3 bg-card">
            <div className="flex-1 min-w-[180px]">
              <p className="font-medium">{owner.full_name || 'Member'}</p>
              <p className="text-xs text-muted-foreground">
                {owner.whatsapp || ''} · sumber: {owner.source} ·
                sejak {new Date(owner.granted_at).toLocaleDateString('id-ID')}
                {owner.expires_at && ` · berakhir ${new Date(owner.expires_at).toLocaleDateString('id-ID')}`}
              </p>
              {owner.license_key && (
                <p className="text-xs font-mono mt-1 flex items-center gap-2">
                  <KeyRound className="w-3.5 h-3.5" /> {owner.license_key}
                  <Badge variant={owner.license_status === 'active' ? 'secondary' : 'destructive'}>
                    {owner.license_status}
                  </Badge>
                  <button
                    type="button"
                    className="text-muted-foreground hover:text-foreground"
                    onClick={() => {
                      navigator.clipboard.writeText(owner.license_key!);
                      toast({ title: 'Kunci lisensi disalin' });
                    }}
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </p>
              )}
            </div>
            <Button
              size="sm" variant="outline"
              onClick={() => {
                if (confirm('Cabut akses member ini? Kunci lisensinya ikut terhapus.')) {
                  revokeAccess.mutate(owner.id);
                }
              }}
            >
              Cabut Akses
            </Button>
          </div>
        ))}
        {!ownersQuery.isLoading && owners.length === 0 && (
          <div className="border rounded-xl p-6 text-center text-sm text-muted-foreground">
            Belum ada pemilik paket ini.
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminPackages;
