import React, { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Users, Shield, ShieldOff, KeyRound, Eye, EyeOff, Plus, Pencil, Trash2, Search, BookOpen, RefreshCw, MessageCircle, Copy, Check, ExternalLink, Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious, PaginationEllipsis } from '@/components/ui/pagination';

const ITEMS_PER_PAGE = 10;

type MemberTier = 'free' | 'premium' | 'vip';

interface MemberProfile {
  id: string;
  user_id: string;
  full_name: string;
  whatsapp: string | null;
  tier: MemberTier;
  is_approved: boolean;
  created_at: string;
  email: string;
}

const callEdgeFunction = async (method: string, body?: any) => {
  let { data: { session } } = await supabase.auth.getSession();

  // Otomatis refresh jika sesi tidak ada atau mendekati expired (<60s)
  if (!session || (session.expires_at && session.expires_at * 1000 < Date.now() + 60000)) {
    const { data: refreshData } = await supabase.auth.refreshSession();
    if (refreshData?.session) session = refreshData.session;
  }

  const baseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://vcdetvaxofphwdcsecos.supabase.co';
  const anonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZjZGV0dmF4b2ZwaHdkY3NlY29zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkzMDEwMjEsImV4cCI6MjEwNDg3NzAyMX0.0sjdNUqgkIyIILVUTSZs8hiigoFteAa6EGMfUTs-IzA';

  const res = await fetch(
    `${baseUrl}/functions/v1/admin-manage-members`,
    {
      method,
      headers: {
        Authorization: `Bearer ${session?.access_token}`,
        apikey: anonKey,
        'Content-Type': 'application/json',
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    }
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Request failed (${res.status})`);
  }
  return res.json();
};

const generateReadablePassword = () => {
  const adjectives = ['Hebat', 'Sukses', 'Keren', 'Maju', 'Juara', 'Cerdas', 'Kreatif', 'Pintar', 'Fokus', 'Semangat'];
  const nouns = ['Belajar', 'Karya', 'Akses', 'Member', 'Digital', 'Projek', 'Cuan', 'Bintang', 'Kreasi'];
  const symbols = ['!', '#', '$', '@', '*'];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const num = Math.floor(100 + Math.random() * 900);
  const sym = symbols[Math.floor(Math.random() * symbols.length)];
  return `${adj}${noun}${num}${sym}`;
};

const formatWhatsAppNumber = (phone: string | null | undefined): string => {
  if (!phone) return '';
  let cleaned = phone.replace(/[^0-9]/g, '');
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1);
  } else if (cleaned.startsWith('8')) {
    cleaned = '628' + cleaned.slice(1);
  }
  return cleaned;
};

const getResetPasswordWaMessage = (name: string, email: string, pass: string): string => {
  return `Halo Kak ${name || 'Member'} 👋

Berikut adalah informasi akses login akun Member Area Anda di PakHusnul.id:

📧 *Email:* ${email || '-'}
🔑 *Password Baru:* ${pass}
🌐 *Link Login:* https://pakhusnul.id/member/login

Demi keamanan & privasi, silakan segera login dan ganti password ini dengan password pribadi Anda di menu *Pengaturan Akun* ya kak.

Jika ada kendala saat masuk, silakan langsung balas pesan ini. Terima kasih! 🙏`;
};

const AdminMembers = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Search & pagination state
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Dialogs state
  const [resetDialog, setResetDialog] = useState<{
    open: boolean;
    member: MemberProfile | null;
    loading: boolean;
    isSuccess: boolean;
  }>({ open: false, member: null, loading: false, isSuccess: false });
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(true);
  const [copiedText, setCopiedText] = useState(false);
  const [copiedPass, setCopiedPass] = useState(false);

  const [createDialog, setCreateDialog] = useState(false);
  const [createForm, setCreateForm] = useState({ email: '', password: '', full_name: '', whatsapp: '' });
  const [createLoading, setCreateLoading] = useState(false);

  const [editDialog, setEditDialog] = useState<{ open: boolean; member: MemberProfile | null }>({ open: false, member: null });
  const [editForm, setEditForm] = useState({ full_name: '', whatsapp: '' });

  // Enrollment dialog
  const [enrollDialog, setEnrollDialog] = useState<{ open: boolean; member: MemberProfile | null }>({ open: false, member: null });
  const [enrollSelected, setEnrollSelected] = useState<Set<string>>(new Set());
  const [enrollSaving, setEnrollSaving] = useState(false);

  const { data: members, isLoading, error: membersError, refetch: refetchMembers } = useQuery({
    queryKey: ['admin-members'],
    queryFn: async (): Promise<MemberProfile[]> => {
      try {
        const data = await callEdgeFunction('GET');
        if (Array.isArray(data)) return data as MemberProfile[];
        throw new Error('Format data member tidak valid');
      } catch (edgeErr: any) {
        console.warn('Gagal memuat via edge function, fallback query langsung ke tabel member_profiles:', edgeErr);
        // Fallback langsung ke public.member_profiles
        const { data: directProfiles, error: directErr } = await supabase
          .from('member_profiles')
          .select('*')
          .order('created_at', { ascending: false });

        if (directErr || !directProfiles) {
          throw new Error(edgeErr?.message || directErr?.message || 'Gagal memuat data member');
        }

        return directProfiles.map((p: any) => ({
          ...p,
          email: p.email || '-',
        })) as MemberProfile[];
      }
    },
    retry: 2,
  });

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
      const { data, error } = await supabase.from('lms_enrollments').select('user_id, course_id');
      if (error) throw error;
      return data as { user_id: string; course_id: string }[];
    },
  });

  const courseCountFor = (userId: string) =>
    (allEnrollments ?? []).filter(e => e.user_id === userId).length;

  const openEnrollDialog = (m: MemberProfile) => {
    const existing = new Set((allEnrollments ?? []).filter(e => e.user_id === m.user_id).map(e => e.course_id));
    setEnrollSelected(existing);
    setEnrollDialog({ open: true, member: m });
  };

  const toggleEnroll = (courseId: string) => {
    setEnrollSelected(prev => {
      const next = new Set(prev);
      if (next.has(courseId)) next.delete(courseId); else next.add(courseId);
      return next;
    });
  };

  const submitEnrollments = async () => {
    if (!enrollDialog.member) return;
    setEnrollSaving(true);
    try {
      const userId = enrollDialog.member.user_id;
      const current = new Set((allEnrollments ?? []).filter(e => e.user_id === userId).map(e => e.course_id));
      const toAdd = [...enrollSelected].filter(c => !current.has(c));
      const toRemove = [...current].filter(c => !enrollSelected.has(c));
      if (toAdd.length) {
        const { error } = await supabase.from('lms_enrollments').insert(toAdd.map(course_id => ({ user_id: userId, course_id })) as any);
        if (error) throw error;
      }
      if (toRemove.length) {
        const { error } = await supabase.from('lms_enrollments').delete().eq('user_id', userId).in('course_id', toRemove);
        if (error) throw error;
      }
      toast({ title: 'Akses kursus diperbarui' });
      queryClient.invalidateQueries({ queryKey: ['admin-lms-enrollments'] });
      setEnrollDialog({ open: false, member: null });
    } catch (e: any) {
      toast({ title: 'Gagal', description: e.message, variant: 'destructive' });
    } finally {
      setEnrollSaving(false);
    }
  };

  // Auto-sync paid course orders to enrollments for registered members
  useEffect(() => {
    if (!members?.length || !allEnrollments) return;
    const syncPaid = async () => {
      try {
        let orders: any[] = [];
        const { data: remoteOrders } = await (supabase as any)
          .from('orders')
          .select('*')
          .eq('status', 'paid')
          .eq('item_type', 'course');
        if (remoteOrders) orders = remoteOrders;

        const raw = localStorage.getItem('local_orders_data');
        if (raw) {
          const local = JSON.parse(raw);
          (local || []).forEach((lo: any) => {
            if (
              lo.status === 'paid' &&
              lo.item_type === 'course' &&
              !orders.some((o) => o.id === lo.id || o.invoice === lo.invoice)
            ) {
              orders.push(lo);
            }
          });
        }
        if (!orders.length) return;

        const emailToUserId = new Map<string, string>();
        members.forEach((m) => {
          if (m.email) emailToUserId.set(m.email.toLowerCase().trim(), m.user_id);
        });

        const enrolledSet = new Set((allEnrollments || []).map((e) => `${e.user_id}_${e.course_id}`));
        const toInsert: { user_id: string; course_id: string }[] = [];

        orders.forEach((o) => {
          const cleanEmail = (o.buyer_email || '').toLowerCase().trim();
          const targetUid = o.user_id || emailToUserId.get(cleanEmail);
          if (targetUid && o.item_id) {
            const key = `${targetUid}_${o.item_id}`;
            if (!enrolledSet.has(key)) {
              enrolledSet.add(key);
              toInsert.push({ user_id: targetUid, course_id: o.item_id });
            }
          }
        });

        if (toInsert.length > 0) {
          await supabase.from('lms_enrollments').insert(toInsert as any);
          queryClient.invalidateQueries({ queryKey: ['admin-lms-enrollments'] });
        }
      } catch { }
    };
    syncPaid();
  }, [members?.length, allEnrollments?.length]);

  // Filter & pagination
  const filteredMembers = (members || []).filter(m => {
    if (!search) return true;
    const q = search.toLowerCase();
    return m.full_name.toLowerCase().includes(q) || (m.email || '').toLowerCase().includes(q) || (m.whatsapp || '').toLowerCase().includes(q);
  });
  const totalPages = Math.max(1, Math.ceil(filteredMembers.length / ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedMembers = filteredMembers.slice((safeCurrentPage - 1) * ITEMS_PER_PAGE, safeCurrentPage * ITEMS_PER_PAGE);

  // All entitlement writes go through SECURITY DEFINER admin RPCs.
  const setTier = useMutation({
    mutationFn: async ({ id, tier }: { id: string; tier: MemberTier }) => {
      if (tier === 'free') {
        const { error } = await (supabase.rpc as any)('admin_set_member_subscription', {
          p_member_id: id, p_tier: 'free', p_expires_at: null,
        });
        if (error) throw error;
        return;
      }
      const months = 1;
      if (months === 0) {
        const { error } = await (supabase.rpc as any)('admin_set_member_permanent', { p_member_id: id, p_tier: tier });
        if (error) throw error;
        return;
      }
      const expires = new Date();
      expires.setMonth(expires.getMonth() + months);
      const { error } = await (supabase.rpc as any)('admin_set_member_subscription', {
        p_member_id: id, p_tier: tier, p_expires_at: expires.toISOString(),
      });
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-members'] }); toast({ title: 'Tier member diperbarui' }); },
    onError: (e: Error) => { toast({ title: 'Gagal update', description: e.message, variant: 'destructive' }); },
  });

  const setApproved = useMutation({
    mutationFn: async ({ id, is_approved }: { id: string; is_approved: boolean }) => {
      const { error } = await (supabase.rpc as any)('admin_set_member_approved', { p_member_id: id, p_is_approved: is_approved });
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-members'] }); toast({ title: 'Status member diperbarui' }); },
    onError: (e: Error) => { toast({ title: 'Gagal update', description: e.message, variant: 'destructive' }); },
  });

  const updateContact = useMutation({
    mutationFn: async ({ id, full_name, whatsapp }: { id: string; full_name: string; whatsapp: string | null }) => {
      const { error } = await (supabase.rpc as any)('admin_update_member_contact', {
        p_member_id: id, p_full_name: full_name, p_whatsapp: whatsapp,
      });
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-members'] }); toast({ title: 'Member berhasil diupdate' }); },
    onError: (e: Error) => { toast({ title: 'Gagal update', description: e.message, variant: 'destructive' }); },
  });


  // Reset password
  const handleResetPassword = (member: MemberProfile) => {
    const generated = generateReadablePassword();
    setNewPassword(generated);
    setShowPassword(true);
    setCopiedText(false);
    setCopiedPass(false);
    setResetDialog({ open: true, member, loading: false, isSuccess: false });
  };

  const handleRegeneratePassword = () => {
    const generated = generateReadablePassword();
    setNewPassword(generated);
    setCopiedPass(false);
    setCopiedText(false);
    toast({ title: 'Password baru di-generate!', description: generated });
  };

  const submitResetPassword = async (openWhatsAppAfter = false) => {
    if (!resetDialog.member || newPassword.length < 6) return;
    setResetDialog(p => ({ ...p, loading: true }));
    try {
      await callEdgeFunction('POST', { action: 'reset-password', user_id: resetDialog.member.user_id, new_password: newPassword });
      toast({ title: 'Password berhasil direset!' });
      setResetDialog(p => ({ ...p, loading: false, isSuccess: true }));

      if (openWhatsAppAfter && resetDialog.member.whatsapp) {
        const cleanWa = formatWhatsAppNumber(resetDialog.member.whatsapp);
        if (cleanWa) {
          const msg = getResetPasswordWaMessage(resetDialog.member.full_name, resetDialog.member.email, newPassword);
          window.open(`https://wa.me/${cleanWa}?text=${encodeURIComponent(msg)}`, '_blank');
        }
      }
    } catch (err: any) {
      toast({ title: 'Gagal', description: err.message, variant: 'destructive' });
      setResetDialog(p => ({ ...p, loading: false }));
    }
  };

  const handleCopyMessage = () => {
    if (!resetDialog.member) return;
    const msg = getResetPasswordWaMessage(resetDialog.member.full_name, resetDialog.member.email, newPassword);
    navigator.clipboard.writeText(msg);
    setCopiedText(true);
    toast({ title: 'Pesan WhatsApp tersalin ke clipboard!' });
    setTimeout(() => setCopiedText(false), 3000);
  };

  const handleCopyPasswordOnly = () => {
    navigator.clipboard.writeText(newPassword);
    setCopiedPass(true);
    toast({ title: 'Password tersalin!' });
    setTimeout(() => setCopiedPass(false), 3000);
  };

  // Create member
  const submitCreateMember = async () => {
    if (!createForm.email || !createForm.password || !createForm.full_name) return;
    setCreateLoading(true);
    try {
      await callEdgeFunction('POST', { action: 'create-member', ...createForm });
      toast({ title: 'Member berhasil ditambahkan!' });
      queryClient.invalidateQueries({ queryKey: ['admin-members'] });
      setCreateDialog(false);
      setCreateForm({ email: '', password: '', full_name: '', whatsapp: '' });
    } catch (err: any) {
      toast({ title: 'Gagal', description: err.message, variant: 'destructive' });
    } finally {
      setCreateLoading(false);
    }
  };

  // Edit member
  const openEditDialog = (m: MemberProfile) => { setEditDialog({ open: true, member: m }); setEditForm({ full_name: m.full_name, whatsapp: m.whatsapp || '' }); };
  const submitEditMember = () => {
    if (!editDialog.member) return;
    updateContact.mutate({ id: editDialog.member.id, full_name: editForm.full_name, whatsapp: editForm.whatsapp || null });
    setEditDialog({ open: false, member: null });
  };

  // Delete member
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  const handleDeleteMember = async (member: MemberProfile) => {
    setDeleteLoading(member.user_id);
    try {
      await callEdgeFunction('POST', { action: 'delete-member', user_id: member.user_id });
      toast({ title: 'Member berhasil dihapus' });
      queryClient.invalidateQueries({ queryKey: ['admin-members'] });
    } catch (err: any) {
      toast({ title: 'Gagal', description: err.message, variant: 'destructive' });
    } finally {
      setDeleteLoading(null);
    }
  };

  return (
    <AdminLayout title="Kelola Member">
      <div className="space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <Users className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
            <h1 className="text-xl sm:text-2xl font-bold">Kelola Member</h1>
            {members && (
              <Badge variant="secondary" className="text-xs">
                {search && filteredMembers.length !== members.length
                  ? `${filteredMembers.length} dari ${members.length} member`
                  : `${members.length} member`}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetchMembers()}
              disabled={isLoading}
              className="h-9 px-3"
              title="Muat ulang data member"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
            <Button onClick={() => setCreateDialog(true)} size="sm" className="flex-1 sm:flex-initial h-9">
              <Plus className="w-4 h-4 mr-1" /> Tambah Member
            </Button>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Cari nama, email, atau WhatsApp..."
            value={search}
            onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
            className="pl-9"
          />
        </div>
        {membersError ? (
          <div className="border border-destructive/30 bg-destructive/5 rounded-xl p-6 text-center space-y-3">
            <p className="text-destructive font-semibold text-sm sm:text-base">
              Gagal memuat daftar member: {(membersError as Error).message || 'Koneksi atau sesi admin bermasalah'}
            </p>
            <p className="text-xs text-muted-foreground">
              Pastikan Anda masih terautentikasi sebagai Admin, atau klik tombol muat ulang di bawah.
            </p>
            <Button variant="outline" size="sm" onClick={() => refetchMembers()} className="gap-2">
              <RefreshCw className="w-4 h-4" /> Coba Muat Ulang
            </Button>
          </div>
        ) : isLoading ? (
          <div className="space-y-2">{[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
        ) : paginatedMembers.length > 0 ? (
          <>
            <div className="space-y-3">
              {paginatedMembers.map(member => (
                <div key={member.id} className="border border-border bg-card rounded-xl p-3.5 sm:p-4 transition-all hover:shadow-sm space-y-3">
                  <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 sm:gap-4">
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-sm sm:text-base truncate">{member.full_name}</p>
                        <span className="text-[11px] text-muted-foreground shrink-0 md:hidden">
                          {new Date(member.created_at).toLocaleDateString('id-ID')}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{member.email || '-'}</p>
                      <p className="text-xs sm:text-sm text-muted-foreground font-mono">{member.whatsapp || '-'}</p>
                    </div>
                    <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 pt-2 xl:pt-0 border-t xl:border-t-0 border-border/60">
                      <Select value={member.tier} onValueChange={(value) => setTier.mutate({ id: member.id, tier: value as MemberTier })}>
                        <SelectTrigger className="w-full sm:w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="free">Free</SelectItem>
                          <SelectItem value="premium">Premium</SelectItem>
                          <SelectItem value="vip">VIP</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button variant="outline" size="sm" className="h-8 text-xs justify-center" onClick={() => setApproved.mutate({ id: member.id, is_approved: !member.is_approved })}>
                        {member.is_approved ? <><Shield className="w-3.5 h-3.5 mr-1 text-primary shrink-0" /> Aktif</> : <><ShieldOff className="w-3.5 h-3.5 mr-1 text-destructive shrink-0" /> Diblokir</>}
                      </Button>
                      <Button variant="outline" size="sm" className="h-8 text-xs justify-center col-span-2 sm:col-span-1" onClick={() => openEnrollDialog(member)}>
                        <BookOpen className="w-3.5 h-3.5 mr-1 shrink-0" /> Akses Kursus ({courseCountFor(member.user_id)})
                      </Button>
                      <Button variant="outline" size="sm" className="h-8 text-xs justify-center" onClick={() => openEditDialog(member)}>
                        <Pencil className="w-3.5 h-3.5 mr-1 shrink-0" /> Edit
                      </Button>
                      <Button variant="outline" size="sm" className="h-8 text-xs justify-center" onClick={() => handleResetPassword(member)}>
                        <KeyRound className="w-3.5 h-3.5 mr-1 shrink-0" /> Reset PW
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 text-xs text-destructive col-span-2 sm:col-span-1 justify-center">
                            <Trash2 className="w-3.5 h-3.5 mr-1 shrink-0" /> Hapus
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader><AlertDialogTitle>Hapus member?</AlertDialogTitle><AlertDialogDescription>Member "{member.full_name}" ({member.email}) akan dihapus permanen termasuk akun loginnya.</AlertDialogDescription></AlertDialogHeader>
                          <AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction onClick={() => handleDeleteMember(member)}>Hapus</AlertDialogAction></AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                      <span className="hidden md:inline text-xs text-muted-foreground">{new Date(member.created_at).toLocaleDateString('id-ID')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {totalPages > 1 && (
              <Pagination>
                <PaginationContent className="flex-wrap justify-center gap-1">
                  <PaginationItem>
                    <PaginationPrevious href="#" onClick={e => { e.preventDefault(); setCurrentPage(p => Math.max(1, p - 1)); }} />
                  </PaginationItem>
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(p => p === 1 || p === totalPages || Math.abs(p - safeCurrentPage) <= 1)
                    .map((page, idx, arr) => (
                      <React.Fragment key={page}>
                        {idx > 0 && page - arr[idx - 1] > 1 && (
                          <PaginationItem>
                            <PaginationEllipsis />
                          </PaginationItem>
                        )}
                        <PaginationItem>
                          <PaginationLink href="#" isActive={page === safeCurrentPage} onClick={e => { e.preventDefault(); setCurrentPage(page); }}>
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      </React.Fragment>
                    ))}
                  <PaginationItem>
                    <PaginationNext href="#" onClick={e => { e.preventDefault(); setCurrentPage(p => Math.min(totalPages, p + 1)); }} />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </>
        ) : (
          <p className="text-center py-12 text-muted-foreground">{search ? 'Tidak ada member yang cocok' : 'Belum ada member terdaftar'}</p>
        )}
      </div>

      {/* Reset Password Dialog */}
      <Dialog open={resetDialog.open} onOpenChange={(open) => { if (!open) { setResetDialog(p => ({ ...p, open: false, isSuccess: false })); setNewPassword(''); } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <KeyRound className="w-5 h-5 text-primary" />
              Reset Password Member
            </DialogTitle>
            <DialogDescription>
              {resetDialog.member ? (
                <span>
                  Member: <strong className="text-foreground">{resetDialog.member.full_name}</strong> ({resetDialog.member.email})
                </span>
              ) : ''}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-1">
            {resetDialog.isSuccess && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>Password akun berhasil diperbarui di database! Anda dapat langsung mengirimkannya ke WhatsApp member.</span>
              </div>
            )}

            {/* Input Password Generator */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="admin-reset-pw" className="text-xs font-semibold">Password Baru (Otomatis Dibuatkan)</Label>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRegeneratePassword}
                    className="h-7 text-xs px-2 text-primary hover:text-primary gap-1"
                    title="Buat password unik lain"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Acak Ulang
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleCopyPasswordOnly}
                    className="h-7 text-xs px-2 gap-1"
                    title="Salin password saja"
                  >
                    {copiedPass ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedPass ? 'Tersalin' : 'Salin PW'}
                  </Button>
                </div>
              </div>
              <div className="relative">
                <Input
                  id="admin-reset-pw"
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="Min. 6 karakter"
                  className="pr-10 font-mono font-medium text-sm tracking-wide"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Sistem telah membuatkan password unik yang aman & mudah dibaca. Anda juga bisa mengetik manual.
              </p>
            </div>

            {/* Preview Pesan WhatsApp */}
            {resetDialog.member && (
              <div className="space-y-1.5 border border-border/80 bg-muted/40 rounded-xl p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <MessageCircle className="w-4 h-4 text-emerald-500" />
                    <span>Draf Pesan WhatsApp</span>
                    {resetDialog.member.whatsapp ? (
                      <Badge variant="outline" className="text-[10px] font-mono py-0 h-4">
                        {formatWhatsAppNumber(resetDialog.member.whatsapp)}
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-[10px] text-destructive py-0 h-4">
                        WA belum terdaftar
                      </Badge>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCopyMessage}
                    className="h-7 text-xs px-2 gap-1 bg-background"
                  >
                    {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedText ? 'Tersalin' : 'Salin Pesan'}
                  </Button>
                </div>
                <div className="bg-background/80 border border-border/60 rounded-lg p-2.5 text-xs font-mono whitespace-pre-wrap max-h-44 overflow-y-auto leading-relaxed text-muted-foreground">
                  {getResetPasswordWaMessage(resetDialog.member.full_name, resetDialog.member.email, newPassword)}
                </div>
                {!resetDialog.member.whatsapp && (
                  <p className="text-[11px] text-amber-500">
                    * Nomor WhatsApp member belum terisi di profil. Silakan salin pesan di atas untuk dikirimkan secara manual.
                  </p>
                )}
              </div>
            )}
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => {
                setResetDialog(p => ({ ...p, open: false, isSuccess: false }));
                setNewPassword('');
              }}
            >
              {resetDialog.isSuccess ? 'Tutup' : 'Batal'}
            </Button>

            {/* Action buttons */}
            {!resetDialog.isSuccess ? (
              <>
                <Button
                  variant="outline"
                  disabled={newPassword.length < 6 || resetDialog.loading}
                  onClick={() => submitResetPassword(false)}
                >
                  {resetDialog.loading ? 'Menyimpan...' : 'Reset Saja'}
                </Button>
                {resetDialog.member?.whatsapp && formatWhatsAppNumber(resetDialog.member.whatsapp) ? (
                  <Button
                    className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
                    disabled={newPassword.length < 6 || resetDialog.loading}
                    onClick={() => submitResetPassword(true)}
                  >
                    <MessageCircle className="w-4 h-4" />
                    {resetDialog.loading ? 'Menyimpan...' : 'Reset & Buka WhatsApp'}
                  </Button>
                ) : (
                  <Button
                    variant="default"
                    disabled={newPassword.length < 6 || resetDialog.loading}
                    onClick={() => submitResetPassword(false)}
                  >
                    {resetDialog.loading ? 'Menyimpan...' : 'Reset Password'}
                  </Button>
                )}
              </>
            ) : (
              resetDialog.member?.whatsapp && formatWhatsAppNumber(resetDialog.member.whatsapp) && (
                <Button
                  className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
                  onClick={() => {
                    const cleanWa = formatWhatsAppNumber(resetDialog.member!.whatsapp);
                    const msg = getResetPasswordWaMessage(resetDialog.member!.full_name, resetDialog.member!.email, newPassword);
                    window.open(`https://wa.me/${cleanWa}?text=${encodeURIComponent(msg)}`, '_blank');
                  }}
                >
                  <MessageCircle className="w-4 h-4" />
                  Kirim via WhatsApp
                </Button>
              )
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Member Dialog */}
      <Dialog open={createDialog} onOpenChange={setCreateDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Tambah Member Baru</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Email *</Label><Input type="email" value={createForm.email} onChange={e => setCreateForm(p => ({ ...p, email: e.target.value }))} /></div>
            <div><Label>Password *</Label><Input type="password" value={createForm.password} onChange={e => setCreateForm(p => ({ ...p, password: e.target.value }))} placeholder="Min. 6 karakter" /></div>
            <div><Label>Nama Lengkap *</Label><Input value={createForm.full_name} onChange={e => setCreateForm(p => ({ ...p, full_name: e.target.value }))} /></div>
            <div><Label>WhatsApp</Label><Input value={createForm.whatsapp} onChange={e => setCreateForm(p => ({ ...p, whatsapp: e.target.value }))} placeholder="08xxxxxxxxxx" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialog(false)}>Batal</Button>
            <Button disabled={!createForm.email || !createForm.full_name || createForm.password.length < 6 || createLoading} onClick={submitCreateMember}>{createLoading ? 'Menyimpan...' : 'Tambah Member'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Member Dialog */}
      <Dialog open={editDialog.open} onOpenChange={o => { if (!o) setEditDialog({ open: false, member: null }); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Profil Member</DialogTitle><DialogDescription>{editDialog.member?.email}</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <div><Label>Nama Lengkap</Label><Input value={editForm.full_name} onChange={e => setEditForm(p => ({ ...p, full_name: e.target.value }))} /></div>
            <div><Label>WhatsApp</Label><Input value={editForm.whatsapp} onChange={e => setEditForm(p => ({ ...p, whatsapp: e.target.value }))} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialog({ open: false, member: null })}>Batal</Button>
            <Button onClick={submitEditMember} disabled={!editForm.full_name}>Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Enroll Courses Dialog */}
      <Dialog open={enrollDialog.open} onOpenChange={o => { if (!o) setEnrollDialog({ open: false, member: null }); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Atur Akses Kursus LMS</DialogTitle>
            <DialogDescription>
              Pilih kursus yang boleh diakses oleh <strong>{enrollDialog.member?.full_name}</strong> di menu "Kursus Saya".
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
            <Button variant="outline" onClick={() => setEnrollDialog({ open: false, member: null })}>Batal</Button>
            <Button onClick={submitEnrollments} disabled={enrollSaving}>{enrollSaving ? 'Menyimpan...' : 'Simpan'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminMembers;
