import React, { useState } from 'react';
import { useBonusBundles, useBundleItems, useBundleMembers } from '@/hooks/useBonusBundles';
import { useProducts } from '@/hooks/useProducts';
import { useFreeApps } from '@/hooks/useFreeApps';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Pencil, Trash2, Package, ArrowLeft, Users, ShoppingBag, Upload, Search, Eye } from 'lucide-react';
import { TierBadge } from '@/components/member/TierBadge';
import BonusTextManager from '@/components/admin/bonus/BonusTextManager';
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

type MemberTier = 'free' | 'premium' | 'vip';

const AdminBonusBundles = () => {
  const { bundlesQuery, createBundle, updateBundle, deleteBundle } = useBonusBundles();
  const [selectedBundleId, setSelectedBundleId] = useState<string | null>(null);
  const [bundleDialogOpen, setBundleDialogOpen] = useState(false);
  const [editBundleId, setEditBundleId] = useState<string | null>(null);
  const [bundleForm, setBundleForm] = useState({ title: '', description: '' });

  const bundles = bundlesQuery.data || [];
  const selectedBundle = bundles.find(b => b.id === selectedBundleId);

  const openCreateBundle = () => {
    setEditBundleId(null);
    setBundleForm({ title: '', description: '' });
    setBundleDialogOpen(true);
  };

  const openEditBundle = (bundle: any) => {
    setEditBundleId(bundle.id);
    setBundleForm({ title: bundle.title, description: bundle.description || '' });
    setBundleDialogOpen(true);
  };

  const handleSaveBundle = () => {
    const payload = { title: bundleForm.title, description: bundleForm.description || null };
    if (editBundleId) {
      updateBundle.mutate({ id: editBundleId, ...payload }, { onSuccess: () => setBundleDialogOpen(false) });
    } else {
      createBundle.mutate(payload as any, { onSuccess: () => setBundleDialogOpen(false) });
    }
  };

  if (selectedBundleId && selectedBundle) {
    return (
      <BundleDetail
        bundle={selectedBundle}
        onBack={() => setSelectedBundleId(null)}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openCreateBundle} size="sm"><Plus className="w-4 h-4 mr-1" /> Buat Bundle</Button>
      </div>

      {bundlesQuery.isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : bundles.length === 0 ? (
        <p className="text-center text-muted-foreground py-12">Belum ada bonus bundle. Klik "Buat Bundle" untuk mulai.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bundles.map(bundle => (
            <div
              key={bundle.id}
              className="border rounded-lg p-4 space-y-3 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setSelectedBundleId(bundle.id)}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">{bundle.title}</h3>
                  {bundle.description && <p className="text-sm text-muted-foreground line-clamp-2">{bundle.description}</p>}
                </div>
                <Switch
                  checked={bundle.is_active}
                  onCheckedChange={(e) => {
                    e; // prevent click propagation handled by stopPropagation below
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    updateBundle.mutate({ id: bundle.id, is_active: !bundle.is_active });
                  }}
                />
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  <Package className="w-3 h-3 mr-1" />
                  Bundle
                </Badge>
                <Badge variant={bundle.is_active ? 'default' : 'secondary'} className="text-xs">
                  {bundle.is_active ? 'Aktif' : 'Nonaktif'}
                </Badge>
              </div>
              <div className="flex gap-1 justify-end" onClick={e => e.stopPropagation()}>
                <Button variant="ghost" size="icon" onClick={() => openEditBundle(bundle)}><Pencil className="w-4 h-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => { if (confirm('Hapus bundle ini?')) deleteBundle.mutate(bundle.id); }}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={bundleDialogOpen} onOpenChange={setBundleDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editBundleId ? 'Edit Bundle' : 'Buat Bundle Baru'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nama Bundle</Label>
              <Input value={bundleForm.title} onChange={e => setBundleForm({ ...bundleForm, title: e.target.value })} placeholder="Contoh: Bonus Launch Ecourse AI" />
            </div>
            <div>
              <Label>Deskripsi (opsional)</Label>
              <Textarea value={bundleForm.description} onChange={e => setBundleForm({ ...bundleForm, description: e.target.value })} placeholder="Deskripsi singkat bundle ini..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBundleDialogOpen(false)}>Batal</Button>
            <Button onClick={handleSaveBundle} disabled={!bundleForm.title || createBundle.isPending || updateBundle.isPending}>
              {editBundleId ? 'Simpan' : 'Buat'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Bundle Detail Component
function BundleDetail({ bundle, onBack }: { bundle: any; onBack: () => void }) {
  const { itemsQuery, addItem, updateItem, deleteItem } = useBundleItems(bundle.id);
  const { membersQuery, addMember, removeMember, bulkImport } = useBundleMembers(bundle.id);
  const productsQuery = useProducts();
  const appsQuery = useFreeApps();

  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [itemForm, setItemForm] = useState({ source_type: 'product', source_id: '', discount_percent: 100, discount_code: '', custom_link: '' });

  // View & Edit item states
  const [viewItem, setViewItem] = useState<any>(null);
  const [editItemDialogOpen, setEditItemDialogOpen] = useState(false);
  const [editItemForm, setEditItemForm] = useState({ id: '', discount_percent: 100, discount_code: '', custom_link: '' });

  const [memberDialogOpen, setMemberDialogOpen] = useState(false);
  const [memberSearch, setMemberSearch] = useState('');
  const [memberListSearch, setMemberListSearch] = useState('');
  const [selectedMemberIds, setSelectedMemberIds] = useState<Set<string>>(new Set());
  const [bulkDialogOpen, setBulkDialogOpen] = useState(false);
  const [bulkEmails, setBulkEmails] = useState('');
  const [bulkResult, setBulkResult] = useState<any>(null);

  const allMembersQuery = useQuery({
    queryKey: ['all-member-profiles-with-email'],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');
      const baseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://vcdetvaxofphwdcsecos.supabase.co';
      const res = await fetch(
        `${baseUrl}/functions/v1/admin-manage-members`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZjZGV0dmF4b2ZwaHdkY3NlY29zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkzMDEwMjEsImV4cCI6MjEwNDg3NzAyMX0.0sjdNUqgkIyIILVUTSZs8hiigoFteAa6EGMfUTs-IzA',
          },
        }
      );
      if (!res.ok) throw new Error('Gagal load member');
      return (await res.json()) as Array<{ id: string; user_id: string; full_name: string; tier: string; whatsapp: string | null; email: string }>;
    },
    enabled: memberDialogOpen,
  });

  const items = itemsQuery.data || [];
  const members = membersQuery.data || [];
  const products = productsQuery.data || [];
  const apps = appsQuery?.data || [];
  const sourceOptions = itemForm.source_type === 'product' ? products : apps;

  const existingMemberIds = new Set(members.map(m => m.member_id));
  const availableMembers = (allMembersQuery.data || [])
    .filter(m => !existingMemberIds.has(m.id))
    .filter(m => {
      if (!memberSearch) return true;
      const q = memberSearch.toLowerCase();
      return m.full_name?.toLowerCase().includes(q) || m.email?.toLowerCase().includes(q);
    });

  const filteredMembers = members.filter(m => {
    if (!memberListSearch) return true;
    const q = memberListSearch.toLowerCase();
    return m.full_name?.toLowerCase().includes(q) || m.whatsapp?.toLowerCase().includes(q);
  });

  const handleAddItem = () => {
    addItem.mutate({
      bundle_id: bundle.id,
      source_type: itemForm.source_type,
      source_id: itemForm.source_id,
      discount_percent: itemForm.discount_percent,
      discount_code: itemForm.discount_code || undefined,
      custom_link: itemForm.custom_link || undefined,
    }, { onSuccess: () => { setItemDialogOpen(false); setItemForm({ source_type: 'product', source_id: '', discount_percent: 100, discount_code: '', custom_link: '' }); } });
  };

  const openEditItem = (item: any) => {
    setEditItemForm({
      id: item.id,
      discount_percent: item.discount_percent,
      discount_code: item.discount_code || '',
      custom_link: item.custom_link || '',
    });
    setEditItemDialogOpen(true);
  };

  const handleEditItem = () => {
    updateItem.mutate({
      id: editItemForm.id,
      discount_percent: editItemForm.discount_percent,
      discount_code: editItemForm.discount_code || null,
      custom_link: editItemForm.custom_link || null,
    }, { onSuccess: () => setEditItemDialogOpen(false) });
  };

  const handleBulkImport = () => {
    const emails = bulkEmails.split('\n').map(e => e.trim()).filter(e => e.length > 0);
    if (emails.length === 0) return;
    bulkImport.mutate(emails, {
      onSuccess: (data) => setBulkResult(data),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack}><ArrowLeft className="w-4 h-4" /></Button>
        <div>
          <h2 className="text-lg font-bold">{bundle.title}</h2>
          {bundle.description && <p className="text-sm text-muted-foreground">{bundle.description}</p>}
        </div>
      </div>

      <Tabs defaultValue="items" className="w-full">
        <TabsList className="w-full">
          <TabsTrigger value="items" className="flex-1 gap-1.5">
            <ShoppingBag className="w-4 h-4" /> Item Bonus ({items.length})
          </TabsTrigger>
          <TabsTrigger value="members" className="flex-1 gap-1.5">
            <Users className="w-4 h-4" /> Member ({members.length})
          </TabsTrigger>
        </TabsList>

        {/* Items Tab */}
        <TabsContent value="items" className="space-y-3">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => setItemDialogOpen(true)}><Plus className="w-4 h-4 mr-1" /> Tambah Item</Button>
          </div>

          {itemsQuery.isLoading ? <Skeleton className="h-32 w-full" /> : items.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">Belum ada item. Tambahkan produk atau app sebagai bonus.</p>
          ) : (
            <div className="space-y-2">
              {items.map(item => (
                <div key={item.id} className="border rounded-lg p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px]">{item.source_type === 'product' ? 'Produk' : 'App'}</Badge>
                      <span className="text-sm font-medium truncate">{item.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.discount_percent === 100 ? (
                        <Badge className="bg-emerald-500 text-white border-0">GRATIS</Badge>
                      ) : (
                        <Badge className="bg-amber-500 text-white border-0">{item.discount_percent}%</Badge>
                      )}
                      {item.discount_code && <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{item.discount_code}</code>}
                    </div>
                  </div>
                  <div className="flex gap-0.5 shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setViewItem(item)}>
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditItem(item)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { if (confirm('Hapus item ini?')) deleteItem.mutate(item.id); }}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Members Tab */}
        <TabsContent value="members" className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Cari member..."
                value={memberListSearch}
                onChange={e => setMemberListSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button size="sm" variant="outline" onClick={() => { setBulkEmails(''); setBulkResult(null); setBulkDialogOpen(true); }}>
              <Upload className="w-4 h-4 mr-1" /> Import
            </Button>
            <Button size="sm" onClick={() => setMemberDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-1" /> Tambah
            </Button>
          </div>

          {membersQuery.isLoading ? <Skeleton className="h-32 w-full" /> : filteredMembers.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              {memberListSearch ? 'Tidak ditemukan.' : 'Belum ada member. Tambahkan member yang berhak mendapatkan bonus ini.'}
            </p>
          ) : (
            <div className="space-y-2">
              {filteredMembers.map(m => (
                <div key={m.id} className="border rounded-lg p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <p className="font-medium text-sm truncate">{m.full_name}</p>
                    <div className="flex items-center gap-2">
                      <TierBadge tier={(m.tier || 'free') as MemberTier} />
                      {m.whatsapp && <span className="text-xs text-muted-foreground">{m.whatsapp}</span>}
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => { if (confirm('Hapus member dari bundle?')) removeMember.mutate(m.id); }}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Add Item Dialog */}
      <Dialog open={itemDialogOpen} onOpenChange={setItemDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Tambah Item Bonus</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Tipe</Label>
              <Select value={itemForm.source_type} onValueChange={v => setItemForm({ ...itemForm, source_type: v, source_id: '' })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="product">Produk</SelectItem>
                  <SelectItem value="app">App</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Pilih {itemForm.source_type === 'product' ? 'Produk' : 'App'}</Label>
              <Select value={itemForm.source_id} onValueChange={v => setItemForm({ ...itemForm, source_id: v })}>
                <SelectTrigger><SelectValue placeholder="Pilih..." /></SelectTrigger>
                <SelectContent>{sourceOptions.map((item: any) => <SelectItem key={item.id} value={item.id}>{item.title}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Diskon (%)</Label>
              <Input type="number" min={0} max={100} value={itemForm.discount_percent} onChange={e => setItemForm({ ...itemForm, discount_percent: Number(e.target.value) })} />
            </div>
            <div>
              <Label>Kode Diskon (opsional)</Label>
              <Input value={itemForm.discount_code} onChange={e => setItemForm({ ...itemForm, discount_code: e.target.value })} />
            </div>
            <div>
              <Label>Link Khusus (opsional)</Label>
              <Input value={itemForm.custom_link} onChange={e => setItemForm({ ...itemForm, custom_link: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setItemDialogOpen(false)}>Batal</Button>
            <Button onClick={handleAddItem} disabled={!itemForm.source_id || addItem.isPending}>Tambahkan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Item Dialog */}
      <Dialog open={!!viewItem} onOpenChange={(open) => { if (!open) setViewItem(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Detail Item</DialogTitle></DialogHeader>
          {viewItem && (
            <div className="space-y-3 text-sm">
              <div><span className="text-muted-foreground">Nama:</span> <span className="font-medium">{viewItem.title}</span></div>
              <div><span className="text-muted-foreground">Tipe:</span> <Badge variant="outline" className="ml-1 text-[10px]">{viewItem.source_type === 'product' ? 'Produk' : 'App'}</Badge></div>
              <div><span className="text-muted-foreground">Diskon:</span> <span className="font-medium">{viewItem.discount_percent}%</span></div>
              {viewItem.discount_code && <div><span className="text-muted-foreground">Kode Diskon:</span> <code className="bg-muted px-1.5 py-0.5 rounded ml-1">{viewItem.discount_code}</code></div>}
              {viewItem.custom_link && <div><span className="text-muted-foreground">Link Khusus:</span> <a href={viewItem.custom_link} target="_blank" rel="noopener noreferrer" className="text-primary underline ml-1 break-all">{viewItem.custom_link}</a></div>}
              {viewItem.original_link && <div><span className="text-muted-foreground">Link Asli:</span> <a href={viewItem.original_link} target="_blank" rel="noopener noreferrer" className="text-primary underline ml-1 break-all">{viewItem.original_link}</a></div>}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewItem(null)}>Tutup</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Item Dialog */}
      <Dialog open={editItemDialogOpen} onOpenChange={setEditItemDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Edit Item Bonus</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Diskon (%)</Label>
              <Input type="number" min={0} max={100} value={editItemForm.discount_percent} onChange={e => setEditItemForm({ ...editItemForm, discount_percent: Number(e.target.value) })} />
            </div>
            <div>
              <Label>Kode Diskon (opsional)</Label>
              <Input value={editItemForm.discount_code} onChange={e => setEditItemForm({ ...editItemForm, discount_code: e.target.value })} />
            </div>
            <div>
              <Label>Link Khusus (opsional)</Label>
              <Input value={editItemForm.custom_link} onChange={e => setEditItemForm({ ...editItemForm, custom_link: e.target.value })} />
            </div>
            <div className="border-t pt-4">
              <BonusTextManager bonusType="bundle_item" bonusId={editItemForm.id} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditItemDialogOpen(false)}>Batal</Button>
            <Button onClick={handleEditItem} disabled={updateItem.isPending}>Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Member Dialog */}
      <Dialog open={memberDialogOpen} onOpenChange={(open) => { setMemberDialogOpen(open); if (!open) { setSelectedMemberIds(new Set()); setMemberSearch(''); } }}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Tambah Member</DialogTitle></DialogHeader>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Cari nama atau email..."
              value={memberSearch}
              onChange={e => setMemberSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="space-y-1 max-h-[350px] overflow-y-auto">
            {allMembersQuery.isLoading ? <Skeleton className="h-32 w-full" /> : availableMembers.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                {memberSearch ? 'Tidak ditemukan.' : 'Semua member sudah ditambahkan.'}
              </p>
            ) : (
              availableMembers.map(m => {
                const isSelected = selectedMemberIds.has(m.id);
                return (
                  <label
                    key={m.id}
                    className="flex items-center gap-3 p-2 border rounded-lg cursor-pointer hover:bg-muted/50"
                  >
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={(checked) => {
                        setSelectedMemberIds(prev => {
                          const next = new Set(prev);
                          if (checked) next.add(m.id); else next.delete(m.id);
                          return next;
                        });
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm truncate">{m.full_name}</p>
                      <p className="text-xs text-muted-foreground truncate">{m.email}</p>
                    </div>
                    <TierBadge tier={(m.tier || 'free') as MemberTier} />
                  </label>
                );
              })
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMemberDialogOpen(false)}>Batal</Button>
            <Button
              disabled={selectedMemberIds.size === 0 || addMember.isPending}
              onClick={async () => {
                for (const memberId of selectedMemberIds) {
                  await addMember.mutateAsync({ bundle_id: bundle.id, member_id: memberId });
                }
                setSelectedMemberIds(new Set());
                setMemberDialogOpen(false);
              }}
            >
              Tambah {selectedMemberIds.size > 0 ? `(${selectedMemberIds.size})` : ''}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Import Dialog */}
      <Dialog open={bulkDialogOpen} onOpenChange={setBulkDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Import Member (Bulk)</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Daftar Email (satu per baris)</Label>
              <Textarea
                value={bulkEmails}
                onChange={e => setBulkEmails(e.target.value)}
                placeholder={"member1@email.com\nmember2@email.com\nmember3@email.com"}
                rows={8}
              />
            </div>
            {bulkResult && (
              <div className="text-sm space-y-1 p-3 bg-muted rounded-lg">
                <p className="font-medium">Hasil Import:</p>
                <p className="text-emerald-600">✓ {bulkResult.inserted} berhasil ditambahkan</p>
                {bulkResult.duplicates > 0 && <p className="text-amber-600">⚠ {bulkResult.duplicates} sudah ada (duplikat)</p>}
                {bulkResult.not_found?.length > 0 && (
                  <div className="text-destructive">
                    <p>✗ {bulkResult.not_found.length} email tidak ditemukan:</p>
                    <ul className="list-disc pl-4 text-xs">
                      {bulkResult.not_found.map((email: string) => <li key={email}>{email}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkDialogOpen(false)}>Tutup</Button>
            <Button onClick={handleBulkImport} disabled={!bulkEmails.trim() || bulkImport.isPending}>
              {bulkImport.isPending ? 'Mengimport...' : 'Import'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default AdminBonusBundles;
