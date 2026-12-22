import { useMemo, useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useSubscriptionPlans, type SubscriptionPlan } from '@/hooks/useSubscriptionPlans';
import { useAdminSubscriptionTransactions } from '@/hooks/useSubscriptionTransactions';
import { supabase } from '@/integrations/supabase/client';
import { CheckCircle2, XCircle, Plus, Pencil, Trash2, CreditCard } from 'lucide-react';
import { useAdminMembersWithEmail, matchMemberQuery, type AdminMemberWithEmail } from '@/hooks/useAdminMembersWithEmail';
import { MemberIdentity } from '@/components/admin/MemberIdentity';

const fmtIDR = (n: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(Number(n || 0));
const fmtDate = (iso?: string | null) => iso ? new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

const statusColor: Record<string, string> = {
  pending: 'bg-amber-500/20 text-amber-500 border-amber-500/30',
  paid: 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30',
  rejected: 'bg-red-500/20 text-red-500 border-red-500/30',
  refunded: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30',
};

// ---------- Plans tab ----------
const PlansTab = () => {
  const { data: plans, isLoading, upsert, remove } = useSubscriptionPlans(false);
  const [dialog, setDialog] = useState<{ open: boolean; plan: Partial<SubscriptionPlan> | null }>({ open: false, plan: null });

  const open = (plan?: SubscriptionPlan) =>
    setDialog({ open: true, plan: plan ?? { tier: 'premium', duration_months: 1, price: 0, is_active: false, display_order: 0, label: '' } });

  const save = () => {
    if (!dialog.plan) return;
    upsert.mutate(dialog.plan as any, { onSuccess: () => setDialog({ open: false, plan: null }) });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold">Paket Langganan</h2>
        <Button size="sm" onClick={() => open()}><Plus className="w-4 h-4 mr-1" /> Tambah Paket</Button>
      </div>
      {isLoading ? <Skeleton className="h-40" /> : (
        <div className="overflow-x-auto">
          <Table className="min-w-[540px]">
            <TableHeader><TableRow>
              <TableHead>Tier</TableHead><TableHead>Label</TableHead><TableHead>Durasi</TableHead>
              <TableHead>Harga</TableHead><TableHead>Aktif</TableHead><TableHead>Urutan</TableHead><TableHead className="w-32">Aksi</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {(plans || []).map(p => (
                <TableRow key={p.id}>
                  <TableCell className="uppercase font-medium">{p.tier}</TableCell>
                  <TableCell>{p.label || '-'}</TableCell>
                  <TableCell>{p.duration_months} bln</TableCell>
                  <TableCell>{Number(p.price) > 0 ? fmtIDR(p.price) : <Badge variant="outline" className="bg-red-500/20 text-red-500 border-red-500/30">Harga belum diatur</Badge>}</TableCell>
                  <TableCell>{p.is_active ? <Badge variant="outline" className="bg-emerald-500/20 text-emerald-500 border-emerald-500/30">Aktif</Badge> : <Badge variant="outline">Nonaktif</Badge>}</TableCell>
                  <TableCell>{p.display_order}</TableCell>
                  <TableCell className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => open(p)}><Pencil className="w-4 h-4" /></Button>
                    <Button size="icon" variant="ghost" className="text-destructive" onClick={() => { if (confirm('Hapus paket ini?')) remove.mutate(p.id); }}><Trash2 className="w-4 h-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={dialog.open} onOpenChange={o => !o && setDialog({ open: false, plan: null })}>
        <DialogContent>
          <DialogHeader><DialogTitle>{dialog.plan?.id ? 'Edit Paket' : 'Tambah Paket'}</DialogTitle></DialogHeader>
          {dialog.plan && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Tier</Label>
                  <Select value={dialog.plan.tier} onValueChange={v => setDialog(d => ({ ...d, plan: { ...d.plan!, tier: v as any } }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="premium">Premium</SelectItem><SelectItem value="vip">VIP</SelectItem></SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Durasi (bulan)</Label>
                  <Input type="number" min={1} value={dialog.plan.duration_months || 1}
                    onChange={e => setDialog(d => ({ ...d, plan: { ...d.plan!, duration_months: parseInt(e.target.value) || 1 } }))} />
                </div>
              </div>
              <div><Label>Label (opsional)</Label><Input value={dialog.plan.label || ''} onChange={e => setDialog(d => ({ ...d, plan: { ...d.plan!, label: e.target.value } }))} placeholder="mis. 1 Bulan / 1 Tahun" /></div>
              <div><Label>Harga (IDR)</Label><Input type="number" min={0} value={dialog.plan.price ?? 0} onChange={e => setDialog(d => ({ ...d, plan: { ...d.plan!, price: parseFloat(e.target.value) || 0 } }))} /></div>
              <div><Label>Urutan tampil</Label><Input type="number" value={dialog.plan.display_order ?? 0} onChange={e => setDialog(d => ({ ...d, plan: { ...d.plan!, display_order: parseInt(e.target.value) || 0 } }))} /></div>
              <div className="flex items-center gap-2"><Switch checked={dialog.plan.is_active ?? true} onCheckedChange={v => setDialog(d => ({ ...d, plan: { ...d.plan!, is_active: v } }))} /><Label>Aktif</Label></div>
              {(dialog.plan.is_active ?? true) && !(Number(dialog.plan.price) > 0) && (
                <p className="text-sm text-red-500">Paket aktif wajib punya harga di atas Rp0. Isi harga dulu, atau matikan Aktif supaya paket ini tidak tampil ke member.</p>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog({ open: false, plan: null })}>Batal</Button>
            <Button onClick={save} disabled={!!dialog.plan && (dialog.plan.is_active ?? true) && !(Number(dialog.plan.price) > 0)}>Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// ---------- Transactions tab ----------
const TransactionsTab = () => {
  const { data: txs, isLoading, create, updateStatus } = useAdminSubscriptionTransactions();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState<any>({ member_id: '', user_id: '', tier: 'premium', duration_months: 1, amount: 0, payment_method: 'manual_transfer', payment_reference: '', notes: '', status: 'paid' });
  const [memberQuery, setMemberQuery] = useState('');

  const { data: members } = useAdminMembersWithEmail();
  const memberById = useMemo(() => {
    const map: Record<string, AdminMemberWithEmail> = {};
    (members || []).forEach(m => { map[m.member_id] = m; });
    return map;
  }, [members]);

  const filtered = useMemo(() => (txs || []).filter(t => statusFilter === 'all' || t.status === statusFilter), [txs, statusFilter]);
  const filteredMembers = useMemo(
    () => (members || []).filter(m => matchMemberQuery(m, memberQuery)).slice(0, 8),
    [members, memberQuery],
  );

  const submit = () => {
    if (!form.member_id || !form.user_id) return;
    create.mutate(form, { onSuccess: () => { setAddOpen(false); setForm({ member_id: '', user_id: '', tier: 'premium', duration_months: 1, amount: 0, payment_method: 'manual_transfer', payment_reference: '', notes: '', status: 'paid' }); setMemberQuery(''); } });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Label>Status:</Label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="refunded">Refunded</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => setAddOpen(true)}><Plus className="w-4 h-4 mr-1" /> Tambah Transaksi Manual</Button>
      </div>

      {isLoading ? <Skeleton className="h-40" /> : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow>
              <TableHead>Tanggal</TableHead><TableHead>Member</TableHead><TableHead>Tier</TableHead><TableHead>Durasi</TableHead>
              <TableHead>Nominal</TableHead><TableHead>Ref</TableHead><TableHead>Status</TableHead><TableHead>Berlaku</TableHead><TableHead className="w-40">Aksi</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {filtered.map(t => (
                <TableRow key={t.id}>
                  <TableCell>{fmtDate(t.created_at)}</TableCell>
                  <TableCell>
                    <MemberIdentity
                      fullName={t.member?.full_name || memberById[t.member_id]?.full_name}
                      email={memberById[t.member_id]?.email}
                      whatsapp={t.member?.whatsapp || memberById[t.member_id]?.whatsapp}
                    />
                  </TableCell>
                  <TableCell className="uppercase">{t.tier}</TableCell>
                  <TableCell>{t.duration_months} bln</TableCell>
                  <TableCell>{fmtIDR(t.amount)}</TableCell>
                  <TableCell className="text-xs">{t.payment_reference || '-'}</TableCell>
                  <TableCell><Badge variant="outline" className={statusColor[t.status]}>{t.status}</Badge></TableCell>
                  <TableCell className="text-xs">{fmtDate(t.starts_at)} → {fmtDate(t.expires_at)}</TableCell>
                  <TableCell className="flex gap-1">
                    {t.status === 'pending' && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => updateStatus.mutate({ id: t.id, status: 'paid' })}>
                          <CheckCircle2 className="w-4 h-4 mr-1" /> Approve
                        </Button>
                        <Button size="sm" variant="ghost" className="text-destructive" onClick={() => updateStatus.mutate({ id: t.id, status: 'rejected' })}>
                          <XCircle className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filtered.length === 0 && <p className="text-center py-8 text-sm text-muted-foreground">Belum ada transaksi.</p>}
        </div>
      )}

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Tambah Transaksi Manual</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Cari Member</Label>
              <Input value={memberQuery} onChange={e => setMemberQuery(e.target.value)} placeholder="Nama, email, atau WhatsApp..." />
              {memberQuery && (
                <div className="border rounded mt-1 max-h-40 overflow-y-auto">
                  {filteredMembers.map(m => (
                    <button key={m.member_id} type="button"
                      onClick={() => { setForm((f: any) => ({ ...f, member_id: m.member_id, user_id: m.user_id })); setMemberQuery(m.full_name || m.email || ''); }}
                      className={`block w-full text-left px-2 py-1.5 text-sm hover:bg-accent ${form.member_id === m.member_id ? 'bg-accent' : ''}`}>
                      <MemberIdentity fullName={m.full_name} email={m.email} whatsapp={m.whatsapp} className="max-w-full" />
                    </button>
                  ))}
                </div>
              )}
              {form.member_id && <p className="text-xs text-emerald-500 mt-1">✓ Terpilih</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Tier</Label>
                <Select value={form.tier} onValueChange={v => setForm((f: any) => ({ ...f, tier: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="premium">Premium</SelectItem><SelectItem value="vip">VIP</SelectItem></SelectContent>
                </Select>
              </div>
              <div><Label>Durasi (bulan)</Label><Input type="number" min={1} value={form.duration_months} onChange={e => setForm((f: any) => ({ ...f, duration_months: parseInt(e.target.value) || 1 }))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Nominal</Label><Input type="number" value={form.amount} onChange={e => setForm((f: any) => ({ ...f, amount: parseFloat(e.target.value) || 0 }))} /></div>
              <div><Label>Metode</Label>
                <Select value={form.payment_method} onValueChange={v => setForm((f: any) => ({ ...f, payment_method: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="manual_transfer">Transfer Manual</SelectItem><SelectItem value="cash">Tunai</SelectItem><SelectItem value="gateway">Gateway</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Referensi (no. transfer / invoice)</Label><Input value={form.payment_reference} onChange={e => setForm((f: any) => ({ ...f, payment_reference: e.target.value }))} /></div>
            <div><Label>Catatan</Label><Textarea rows={2} value={form.notes} onChange={e => setForm((f: any) => ({ ...f, notes: e.target.value }))} /></div>
            <div><Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm((f: any) => ({ ...f, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="paid">Paid (langsung aktifkan)</SelectItem><SelectItem value="pending">Pending (perlu approve)</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Batal</Button>
            <Button onClick={submit} disabled={!form.member_id}>Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// ---------- Active members tab ----------
const ActiveTab = () => {
  const { data: allMembers, isLoading } = useAdminMembersWithEmail();
  const data = useMemo(
    () => (allMembers || [])
      .filter(m => m.tier === 'premium' || m.tier === 'vip')
      .sort((a, b) => (a.subscription_expires_at || '9999').localeCompare(b.subscription_expires_at || '9999')),
    [allMembers],
  );

  const revoke = async (id: string) => {
    if (!confirm('Cabut akses sekarang? Tier akan diturunkan ke Free.')) return;
    const { error } = await (supabase.rpc as any)('admin_revoke_member_subscription', { p_member_id: id });
    if (error) { alert(`Gagal mencabut: ${error.message}`); return; }
    location.reload();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Member Berlangganan Aktif</h2>
      {isLoading ? <Skeleton className="h-40" /> : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow>
              <TableHead>Member</TableHead><TableHead>Tier</TableHead><TableHead>Mulai</TableHead><TableHead>Berakhir</TableHead><TableHead>Sisa</TableHead><TableHead>Status</TableHead><TableHead>Aksi</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {data.map((m: any) => {
                const exp = m.subscription_expires_at ? new Date(m.subscription_expires_at) : null;
                const days = exp ? Math.ceil((exp.getTime() - Date.now()) / (86400000)) : null;
                const color = days === null ? '' : days < 0 ? 'text-red-500' : days <= 7 ? 'text-amber-500' : 'text-emerald-500';
                return (
                  <TableRow key={m.member_id}>
                    <TableCell>
                      <MemberIdentity fullName={m.full_name} email={m.email} whatsapp={m.whatsapp} />
                    </TableCell>
                    <TableCell className="uppercase">{m.tier}</TableCell>
                    <TableCell>{fmtDate(m.subscription_started_at)}</TableCell>
                    <TableCell>{exp ? fmtDate(m.subscription_expires_at) : <span className="text-xs text-muted-foreground">permanen</span>}</TableCell>
                    <TableCell className={color}>{days === null ? '-' : days < 0 ? 'expired' : `${days} hari`}</TableCell>
                    <TableCell><Badge variant="outline">{m.subscription_status || 'active'}</Badge></TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => revoke(m.member_id)}>Cabut</Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {data.length === 0 && <p className="text-center py-8 text-sm text-muted-foreground">Belum ada member berlangganan.</p>}
        </div>
      )}
    </div>
  );
};

// ---------- Promo tab ----------
const PromoTab = () => {
  const link = 'https://pakhusnul.id/subscription';
  const caption1 = `Ketinggalan update AI? 🤖 Tingkatkan produktivitas & skill kamu di pakhusnul.id!\n\nDapatkan akses ke koleksi Bank Prompt Eksklusif, AI Skills, Free Apps, Tutorial, hingga Github Repos. Belajar AI jadi lebih cepat dan mudah!\n\n🚀 Cek paket membership-nya sekarang di sini: ${link}`;
  
  const caption2 = `Sudah punya tools AI tapi bingung cara pakainya untuk nambah penghasilan? 😵‍💫 Gabung membership pakhusnul.id dan temukan caranya!\n\n🔥 Koleksi Bank Prompt siap pakai\n🔥 Akses eksklusif Tutorial & AI Skills\n🔥 Free Apps & GitHub Repos untuk mempermudah kerjamu\n\n👉 Mulai belajar & daftar sekarang: ${link}`;

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Teks promosi berhasil disalin!');
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Materi Promosi Membership</h2>
      <p className="text-sm text-muted-foreground mb-4">Gunakan caption di bawah ini untuk mempromosikan halaman Subscription publik. Klik tombol copy dan bagikan ke grup WhatsApp, Telegram, atau media sosial.</p>
      
      <div className="grid gap-4 md:grid-cols-2">
        <div className="border rounded-xl p-4 bg-muted/20 flex flex-col">
          <h3 className="font-semibold mb-2">Variasi 1 (Fokus Fitur Utama)</h3>
          <Textarea className="min-h-[160px] text-sm mb-3 flex-1" readOnly value={caption1} />
          <Button onClick={() => copyText(caption1)} className="w-full">Copy Text Variasi 1</Button>
        </div>
        <div className="border rounded-xl p-4 bg-muted/20 flex flex-col">
          <h3 className="font-semibold mb-2">Variasi 2 (Fokus Solusi Masalah)</h3>
          <Textarea className="min-h-[160px] text-sm mb-3 flex-1" readOnly value={caption2} />
          <Button onClick={() => copyText(caption2)} className="w-full">Copy Text Variasi 2</Button>
        </div>
      </div>
    </div>
  );
};

const AdminSubscriptions = () => (
  <AdminLayout title="Langganan">
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <CreditCard className="w-5 h-5" />
        <h1 className="text-2xl font-bold">Kelola Langganan</h1>
      </div>
      <Tabs defaultValue="transactions">
        <TabsList className="flex flex-wrap h-auto w-full sm:w-auto justify-start gap-1">
          <TabsTrigger value="transactions" className="text-xs sm:text-sm flex-1 sm:flex-initial">Transaksi</TabsTrigger>
          <TabsTrigger value="plans" className="text-xs sm:text-sm flex-1 sm:flex-initial">Paket</TabsTrigger>
          <TabsTrigger value="active" className="text-xs sm:text-sm flex-1 sm:flex-initial">Member Aktif</TabsTrigger>
          <TabsTrigger value="promo" className="text-xs sm:text-sm flex-1 sm:flex-initial">Promosi</TabsTrigger>
        </TabsList>
        <TabsContent value="transactions"><Card><CardContent className="p-3 sm:p-6"><TransactionsTab /></CardContent></Card></TabsContent>
        <TabsContent value="plans"><Card><CardContent className="p-3 sm:p-6"><PlansTab /></CardContent></Card></TabsContent>
        <TabsContent value="active"><Card><CardContent className="p-3 sm:p-6"><ActiveTab /></CardContent></Card></TabsContent>
        <TabsContent value="promo"><Card><CardContent className="p-3 sm:p-6"><PromoTab /></CardContent></Card></TabsContent>
      </Tabs>
    </div>
  </AdminLayout>
);

export default AdminSubscriptions;
