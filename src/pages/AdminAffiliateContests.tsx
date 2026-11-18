import React, { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useContestsAdmin, useContestProducts, useContestLeaderboard } from '@/hooks/useAffiliateContests';
import { useProducts } from '@/hooks/useProducts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Plus, Pencil, Trash2, Trophy, Eye, EyeOff } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Textarea } from '@/components/ui/textarea';

interface BonusRow { rank: number; bonus: number }

export default function AdminAffiliateContests() {
  const { data: contests, createContest, updateContest, deleteContest } = useContestsAdmin();
  const { data: products } = useProducts();

  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [leaderboardContestId, setLeaderboardContestId] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: '', description: '', start_date: '', end_date: '', is_active: true, show_in_member: true,
    product_ids: [] as string[],
    daily_bonus: [{ rank: 1, bonus: 0 }] as BonusRow[],
    final_bonus: [{ rank: 1, bonus: 0 }] as BonusRow[],
  });

  const resetForm = () => setForm({
    title: '', description: '', start_date: '', end_date: '', is_active: true, show_in_member: true,
    product_ids: [], daily_bonus: [{ rank: 1, bonus: 0 }], final_bonus: [{ rank: 1, bonus: 0 }],
  });

  const openCreate = () => { resetForm(); setEditId(null); setOpen(true); };
  const openEdit = (c: any) => {
    setEditId(c.id);
    setForm({
      title: c.title, description: c.description || '', is_active: c.is_active,
      show_in_member: c.show_in_member ?? true,
      start_date: c.start_date?.substring(0, 10) || '',
      end_date: c.end_date?.substring(0, 10) || '',
      product_ids: [],
      daily_bonus: (c.daily_bonus as BonusRow[])?.length ? c.daily_bonus : [{ rank: 1, bonus: 0 }],
      final_bonus: (c.final_bonus as BonusRow[])?.length ? c.final_bonus : [{ rank: 1, bonus: 0 }],
    });
    setOpen(true);
  };

  // Load contest products when editing
  const { data: editProducts } = useContestProducts(editId || undefined);
  useEffect(() => {
    if (editId && editProducts) {
      setForm(f => ({ ...f, product_ids: editProducts.map(p => p.product_id) }));
    }
  }, [editId, editProducts]);

  const handleSave = () => {
    const payload = {
      title: form.title,
      description: form.description || undefined,
      start_date: new Date(form.start_date).toISOString(),
      end_date: new Date(form.end_date + 'T23:59:59').toISOString(),
      daily_bonus: form.daily_bonus,
      final_bonus: form.final_bonus,
      is_active: form.is_active,
      show_in_member: form.show_in_member,
      product_ids: form.product_ids,
    };
    if (editId) {
      updateContest.mutate({ id: editId, ...payload }, { onSuccess: () => setOpen(false) });
    } else {
      createContest.mutate(payload, { onSuccess: () => setOpen(false) });
    }
  };

  const toggleProduct = (pid: string) => {
    setForm(f => ({
      ...f,
      product_ids: f.product_ids.includes(pid) ? f.product_ids.filter(id => id !== pid) : [...f.product_ids, pid],
    }));
  };

  const addBonusRow = (type: 'daily_bonus' | 'final_bonus') => {
    setForm(f => ({ ...f, [type]: [...f[type], { rank: f[type].length + 1, bonus: 0 }] }));
  };
  const updateBonusRow = (type: 'daily_bonus' | 'final_bonus', idx: number, field: keyof BonusRow, val: number) => {
    setForm(f => {
      const arr = [...f[type]];
      arr[idx] = { ...arr[idx], [field]: val };
      return { ...f, [type]: arr };
    });
  };
  const removeBonusRow = (type: 'daily_bonus' | 'final_bonus', idx: number) => {
    setForm(f => ({ ...f, [type]: f[type].filter((_, i) => i !== idx) }));
  };

  const { data: leaderboardData } = useContestLeaderboard(leaderboardContestId || undefined);

  const isContestActive = (c: any) => {
    const now = new Date();
    return c.is_active && new Date(c.start_date) <= now && new Date(c.end_date) >= now;
  };

  return (
    <AdminLayout title="Kontes Affiliate">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
        <h2 className="text-lg font-bold">Daftar Kontes</h2>
        <Button onClick={openCreate} size="sm" className="h-9"><Plus className="w-4 h-4 mr-1" /> Buat Kontes</Button>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table className="min-w-[540px]">
            <TableHeader>
              <TableRow>
                <TableHead>Judul</TableHead>
                <TableHead>Periode</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contests?.map(c => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">
                    {c.title}
                    {!(c as any).show_in_member && <Badge variant="outline" className="ml-2 text-xs">Hidden</Badge>}
                  </TableCell>
                  <TableCell className="text-sm">
                    {format(new Date(c.start_date), 'd MMM yyyy', { locale: localeId })} — {format(new Date(c.end_date), 'd MMM yyyy', { locale: localeId })}
                  </TableCell>
                  <TableCell>
                    {isContestActive(c) ? (
                      <Badge className="bg-green-500/20 text-green-700">Berlangsung</Badge>
                    ) : c.is_active ? (
                      <Badge className="bg-yellow-500/20 text-yellow-700">Terjadwal</Badge>
                    ) : (
                      <Badge variant="secondary">Nonaktif</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" title={(c as any).show_in_member ? 'Sembunyikan dari member' : 'Tampilkan ke member'} onClick={() => updateContest.mutate({ id: c.id, title: c.title, start_date: c.start_date, end_date: c.end_date, daily_bonus: c.daily_bonus as any[], final_bonus: c.final_bonus as any[], is_active: c.is_active, show_in_member: !(c as any).show_in_member, product_ids: [] })}>
                        {(c as any).show_in_member ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 text-muted-foreground" />}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setLeaderboardContestId(c.id)}><Trophy className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="sm" onClick={() => openEdit(c)}><Pencil className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeleteId(c.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {(!contests || contests.length === 0) && (
                <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">Belum ada kontes.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Leaderboard Dialog */}
      <Dialog open={!!leaderboardContestId} onOpenChange={() => setLeaderboardContestId(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Trophy className="w-5 h-5 text-yellow-500" /> Leaderboard</DialogTitle>
          </DialogHeader>
          {leaderboardData?.contest && (
            <div className="mb-2">
              <p className="font-semibold">{leaderboardData.contest.title}</p>
              <p className="text-sm text-muted-foreground">
                {format(new Date(leaderboardData.contest.start_date), 'd MMM yyyy', { locale: localeId })} — {format(new Date(leaderboardData.contest.end_date), 'd MMM yyyy', { locale: localeId })}
              </p>
            </div>
          )}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead className="text-right">Total Poin</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaderboardData?.leaderboard?.map((entry, idx) => (
                <TableRow key={entry.affiliate_id}>
                  <TableCell className="font-bold">{idx + 1}</TableCell>
                  <TableCell>{entry.name}</TableCell>
                  <TableCell className="text-right font-bold">{entry.total_points}</TableCell>
                </TableRow>
              ))}
              {(!leaderboardData?.leaderboard?.length) && (
                <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground py-4">Belum ada data.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </DialogContent>
      </Dialog>

      {/* Form Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editId ? 'Edit Kontes' : 'Buat Kontes Baru'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Judul</Label>
              <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div>
              <Label>Deskripsi</Label>
              <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Mulai</Label><Input type="date" value={form.start_date} onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))} /></div>
              <div><Label>Selesai</Label><Input type="date" value={form.end_date} onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))} /></div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch checked={form.is_active} onCheckedChange={v => setForm(f => ({ ...f, is_active: v }))} />
                <Label>Aktif</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={form.show_in_member} onCheckedChange={v => setForm(f => ({ ...f, show_in_member: v }))} />
                <Label>Tampil di Member</Label>
              </div>
            </div>

            {/* Products */}
            <div>
              <Label className="mb-2 block">Produk yang Dikonteskan</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                {products?.map(p => (
                  <label key={p.id} className="flex items-center gap-2 text-sm cursor-pointer">
                    <Checkbox checked={form.product_ids.includes(p.id)} onCheckedChange={() => toggleProduct(p.id)} />
                    {p.title}
                  </label>
                ))}
              </div>
            </div>

            {/* Daily Bonus */}
            <div>
              <Label className="mb-2 block">Bonus Harian (per hari)</Label>
              {form.daily_bonus.map((row, idx) => (
                <div key={idx} className="flex gap-2 items-center mb-1">
                  <span className="text-sm w-16">Rank {row.rank}</span>
                  <Input type="number" className="w-32" placeholder="Bonus (Rp)" value={row.bonus || ''} onChange={e => updateBonusRow('daily_bonus', idx, 'bonus', Number(e.target.value))} />
                  {form.daily_bonus.length > 1 && <Button variant="ghost" size="sm" onClick={() => removeBonusRow('daily_bonus', idx)}><Trash2 className="w-3 h-3" /></Button>}
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={() => addBonusRow('daily_bonus')}><Plus className="w-3 h-3 mr-1" /> Tambah Rank</Button>
            </div>

            {/* Final Bonus */}
            <div>
              <Label className="mb-2 block">Bonus Akhir Kompetisi</Label>
              {form.final_bonus.map((row, idx) => (
                <div key={idx} className="flex gap-2 items-center mb-1">
                  <span className="text-sm w-16">Rank {row.rank}</span>
                  <Input type="number" className="w-32" placeholder="Bonus (Rp)" value={row.bonus || ''} onChange={e => updateBonusRow('final_bonus', idx, 'bonus', Number(e.target.value))} />
                  {form.final_bonus.length > 1 && <Button variant="ghost" size="sm" onClick={() => removeBonusRow('final_bonus', idx)}><Trash2 className="w-3 h-3" /></Button>}
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={() => addBonusRow('final_bonus')}><Plus className="w-3 h-3 mr-1" /> Tambah Rank</Button>
            </div>

            <Button onClick={handleSave} disabled={!form.title || !form.start_date || !form.end_date || createContest.isPending || updateContest.isPending} className="w-full">
              {editId ? 'Simpan Perubahan' : 'Buat Kontes'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus kontes ini?</AlertDialogTitle>
            <AlertDialogDescription>Data kontes dan produk terkait akan dihapus permanen.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (deleteId) deleteContest.mutate(deleteId); setDeleteId(null); }}>Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
