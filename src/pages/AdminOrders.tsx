import React, { useState, useMemo, useEffect } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useOrders, enrollUserInCourse } from '@/hooks/useOrders';
import { usePaymentSettings } from '@/hooks/usePaymentSettings';
import { OrderFollowUpModal, normalizeWhatsappNumber } from '@/components/admin/OrderFollowUpModal';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Order, OrderStatus } from '@/types/orders';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  ShoppingCart,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  Trash2,
  MessageCircle,
  ExternalLink,
  GraduationCap,
  Package,
  RefreshCw,
  Ticket,
  Copy,
  Check,
  TrendingUp,
  CreditCard,
  AlertCircle,
  FileText,
  Database,
  CheckCheck,
  Bot,
} from 'lucide-react';
import { toast } from 'sonner';

export default function AdminOrders() {
  const queryClient = useQueryClient();
  const { settings: paymentSettings } = usePaymentSettings();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [sqlModalOpen, setSqlModalOpen] = useState(false);
  const [followUpOrder, setFollowUpOrder] = useState<Order | null>(null);

  const {
    orders,
    isLoading,
    refetch,
    approveOrder,
    isApproving,
    cancelOrder,
    isCancelling,
    deleteOrder,
    isDeleting,
  } = useOrders(statusFilter, searchQuery);

  // Modal confirmation states
  const [approveConfirmOrder, setApproveConfirmOrder] = useState<Order | null>(null);
  const [cancelConfirmOrder, setCancelConfirmOrder] = useState<Order | null>(null);

  // Fetch all enrollments to track active course access
  const { data: allEnrollments = [] } = useQuery({
    queryKey: ['admin-lms-enrollments'],
    queryFn: async () => {
      const { data, error } = await supabase.from('lms_enrollments').select('user_id, course_id');
      if (error) return [];
      return data as { user_id: string; course_id: string }[];
    },
  });

  // Fetch all members to match email -> user_id
  const { data: allMembers = [] } = useQuery({
    queryKey: ['admin-members'],
    queryFn: async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.access_token) return [];
        const baseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://vcdetvaxofphwdcsecos.supabase.co';
        const res = await fetch(
          `${baseUrl}/functions/v1/admin-manage-members`,
          {
            headers: { Authorization: `Bearer ${session.access_token}` },
          }
        );
        if (!res.ok) return [];
        const text = await res.text();
        if (text && (text.startsWith('[') || text.startsWith('{'))) {
          const parsed = JSON.parse(text);
          return Array.isArray(parsed) ? parsed : [];
        }
        return [];
      } catch (err) {
        console.warn('Error fetching admin members:', err);
        return [];
      }
    },
  });

  // Lookup maps
  const enrollmentSet = useMemo(() => {
    const set = new Set<string>();
    (allEnrollments || []).forEach((e) => set.add(`${e.user_id}_${e.course_id}`));
    return set;
  }, [allEnrollments]);

  const emailToUserId = useMemo(() => {
    const map = new Map<string, string>();
    (allMembers || []).forEach((m: any) => {
      if (m.email && m.user_id) map.set(m.email.toLowerCase().trim(), m.user_id);
    });
    return map;
  }, [allMembers]);

  const getOrderAccessStatus = (order: Order) => {
    if (order.item_type !== 'course' || !order.item_id) return null;
    const cleanEmail = (order.buyer_email || '').toLowerCase().trim();
    const userId = order.user_id || emailToUserId.get(cleanEmail);
    if (!userId) return { state: 'unregistered' as const, userId: null };
    const isEnrolled = enrollmentSet.has(`${userId}_${order.item_id}`);
    return { state: isEnrolled ? ('enrolled' as const) : ('pending' as const), userId };
  };

  const handleSyncEnrollments = async (silent = false) => {
    setIsSyncing(true);
    try {
      let newlyEnrolled = 0;
      for (const order of orders) {
        if (order.status === 'paid' && order.item_type === 'course' && order.item_id) {
          const cleanEmail = (order.buyer_email || '').toLowerCase().trim();
          const userId = order.user_id || emailToUserId.get(cleanEmail);
          if (userId) {
            const key = `${userId}_${order.item_id}`;
            if (!enrollmentSet.has(key)) {
              const ok = await enrollUserInCourse(userId, order.item_id);
              if (ok) {
                enrollmentSet.add(key);
                newlyEnrolled++;
              }
            }
            if (!order.user_id) {
              await (supabase as any)
                .from('orders')
                .update({ user_id: userId })
                .eq('id', order.id);
            }
          }
        }
      }

      if (newlyEnrolled > 0) {
        queryClient.invalidateQueries({ queryKey: ['admin-lms-enrollments'] });
        queryClient.invalidateQueries({ queryKey: ['admin-members'] });
        queryClient.invalidateQueries({ queryKey: ['lms-my-enrollments'] });
        queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
        toast.success(`Berhasil mengaktifkan akses untuk ${newlyEnrolled} pesanan kursus!`);
      } else if (!silent) {
        toast.info('Semua pesanan lunas sudah memiliki akses kursus aktif.');
      }
    } catch (e: any) {
      if (!silent) toast.error('Gagal sinkronisasi: ' + e.message);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleQuickEnroll = async (order: Order) => {
    const cleanEmail = (order.buyer_email || '').toLowerCase().trim();
    const userId = order.user_id || emailToUserId.get(cleanEmail);
    if (!userId) {
      toast.error(
        `Pembeli (${order.buyer_email}) belum mendaftar akun member. Minta pembeli mendaftar dengan email yang sama untuk membuka akses.`
      );
      return;
    }
    const ok = await enrollUserInCourse(userId, order.item_id);
    if (ok) {
      queryClient.invalidateQueries({ queryKey: ['admin-lms-enrollments'] });
      queryClient.invalidateQueries({ queryKey: ['admin-members'] });
      queryClient.invalidateQueries({ queryKey: ['lms-my-enrollments'] });
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success(`Akses kursus berhasil diaktifkan untuk ${order.buyer_name}!`);
    } else {
      toast.error('Gagal mengaktifkan akses kursus.');
    }
  };

  // Auto-sync on mount / updates if there are paid courses pending enrollment
  useEffect(() => {
    if (!orders.length || !allMembers.length) return;
    const hasPending = orders.some((o) => {
      if (o.status !== 'paid' || o.item_type !== 'course') return false;
      const st = getOrderAccessStatus(o);
      return st?.state === 'pending';
    });
    if (hasPending) {
      handleSyncEnrollments(true);
    }
  }, [orders.length, allMembers.length, allEnrollments.length]);

  // Statistics calculation
  const stats = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter((o) => o.status === 'pending').length;
    const paid = orders.filter((o) => o.status === 'paid').length;
    const cancelled = orders.filter((o) => o.status === 'cancelled').length;
    const totalRevenue = orders
      .filter((o) => o.status === 'paid')
      .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

    return { total, pending, paid, cancelled, totalRevenue };
  }, [orders]);

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(val);
  };

  const formatDate = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success('Disalin ke clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Generate WhatsApp message URL to notify buyer
  const getWhatsAppNotifyUrl = (order: Order) => {
    const targetWa = normalizeWhatsappNumber(order.buyer_whatsapp);

    let text = '';
    if (order.status === 'paid') {
      text =
        `Halo Kak ${order.buyer_name}! 👋\n\n` +
        `Pembayaran untuk pesanan *#${order.invoice}* (${order.item_title}) sebesar *${formatRupiah(order.total_amount)}* telah *TERVERIFIKASI (LUNAS)*. ✅\n\n` +
        `Akses materi Anda sudah otomatis terbuka! Silakan login ke Dashboard Member untuk mulai belajar:\n` +
        `🔗 ${window.location.origin}/member/login\n\n` +
        `Gunakan email terdaftar: *${order.buyer_email}*\n\n` +
        `Selamat belajar dan sukses selalu!`;
    } else {
      text =
        `Halo Kak ${order.buyer_name}! 👋\n\n` +
        `Mengenai pesanan Anda *#${order.invoice}* untuk *${order.item_title}*:\n` +
        `Total tagihan pembayaran adalah *${formatRupiah(order.total_amount)}*.\n\n` +
        `Apakah Anda sudah melakukan transfer atau ada kendala yang bisa kami bantu?`;
    }

    return `https://wa.me/${targetWa}?text=${encodeURIComponent(text)}`;
  };

  const handleConfirmApprove = () => {
    if (!approveConfirmOrder) return;
    approveOrder(approveConfirmOrder);
    setApproveConfirmOrder(null);
  };

  const handleConfirmCancel = () => {
    if (!cancelConfirmOrder) return;
    cancelOrder(cancelConfirmOrder.id);
    setCancelConfirmOrder(null);
  };

  return (
    <AdminLayout title="Pesanan & Transaksi">
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground flex items-center gap-2.5">
              <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6 text-primary shrink-0" />
              <span>Daftar Pesanan &amp; Transaksi</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Pantau pesanan kursus dan produk digital dari pembeli, verifikasi pembayaran, serta aktivasi akses otomatis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleSyncEnrollments(false)}
              disabled={isSyncing}
              className="h-8 text-xs gap-1.5 border-primary/30 text-primary hover:bg-primary/10 flex-1 sm:flex-initial"
              title="Sinkronkan akses kursus LMS ke akun member untuk semua pesanan lunas"
            >
              <GraduationCap className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span className="truncate">{isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Akses'}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSqlModalOpen(true)}
              className="h-8 text-xs gap-1.5 text-muted-foreground hover:text-foreground flex-1 sm:flex-initial"
              title="Lihat & salin skrip trigger PostgreSQL database Supabase untuk auto-enroll permanen"
            >
              <Database className="w-3.5 h-3.5 text-primary shrink-0" />
              <span className="truncate">SQL Trigger</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="h-8 text-xs gap-1.5 shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </Button>
          </div>
        </div>

        {/* 4 Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-4 rounded-2xl bg-card border border-border shadow-xs space-y-1">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
              Total Pesanan
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-foreground">{stats.total}</span>
              <ShoppingCart className="w-4 h-4 text-primary opacity-60" />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 shadow-xs space-y-1">
            <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider block">
              Menunggu Bayar
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-amber-600 dark:text-amber-300">{stats.pending}</span>
              <Clock className="w-4 h-4 text-amber-500 opacity-60" />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 shadow-xs space-y-1">
            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block">
              Lunas &amp; Selesai
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-emerald-600 dark:text-emerald-300">{stats.paid}</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500 opacity-60" />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-br from-primary/15 to-purple-500/10 border border-primary/25 shadow-xs space-y-1">
            <span className="text-[11px] font-semibold text-primary uppercase tracking-wider block">
              Total Omzet Lunas
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-lg sm:text-xl font-black text-foreground truncate">
                {formatRupiah(stats.totalRevenue)}
              </span>
              <TrendingUp className="w-4 h-4 text-primary opacity-70 shrink-0" />
            </div>
          </div>
        </div>

        {/* Filters & Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 rounded-2xl bg-card border border-border shadow-xs">
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-1">
            {[
              { key: 'all', label: 'Semua' },
              { key: 'pending', label: 'Menunggu Bayar' },
              { key: 'paid', label: 'Lunas' },
              { key: 'cancelled', label: 'Dibatalkan' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${statusFilter === tab.key
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari invoice / pembeli..."
              className="h-8 pl-8 text-xs rounded-xl"
            />
          </div>
        </div>

        {/* Mobile Card View (< md) */}
        <div className="md:hidden space-y-3">
          {isLoading ? (
            <div className="p-8 text-center text-xs text-muted-foreground rounded-2xl border bg-card">
              Memuat daftar pesanan...
            </div>
          ) : orders.length === 0 ? (
            <div className="p-10 text-center text-muted-foreground rounded-2xl border bg-card space-y-2">
              <ShoppingCart className="w-8 h-8 text-muted-foreground/30 mx-auto" />
              <p className="text-xs font-medium">Belum ada data pesanan yang sesuai filter.</p>
            </div>
          ) : (
            orders.map((order) => {
              const isPaid = order.status === 'paid';
              const isPending = order.status === 'pending';
              const isCancelled = order.status === 'cancelled';
              const accessStatus = order.item_type === 'course' && isPaid ? getOrderAccessStatus(order) : null;

              return (
                <div
                  key={order.id}
                  className="p-3.5 rounded-2xl border border-border bg-card shadow-xs space-y-3"
                >
                  {/* Top Row: Invoice + Status */}
                  <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-border/60">
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-xs text-foreground truncate">
                          #{order.invoice}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(order.invoice, order.id)}
                          className="text-muted-foreground hover:text-primary shrink-0"
                          title="Salin invoice"
                        >
                          {copiedId === order.id ? (
                            <Check className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                      <p className="text-[11px] text-muted-foreground">{formatDate(order.created_at)}</p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {order.coupon_code && (
                        <Badge
                          variant="outline"
                          className="text-[9px] px-1.5 py-0 border-emerald-500/30 text-emerald-600 bg-emerald-500/5 font-mono"
                        >
                          <Ticket className="w-2.5 h-2.5 mr-0.5" />
                          {order.coupon_code}
                        </Badge>
                      )}
                      {isPaid && (
                        <Badge className="bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                          Lunas
                        </Badge>
                      )}
                      {isPending && (
                        <Badge className="bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30 text-[10px] font-bold">
                          Pending
                        </Badge>
                      )}
                      {isCancelled && (
                        <Badge variant="outline" className="text-[10px] text-muted-foreground">
                          Batal
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Buyer & Item Info */}
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-2.5">
                      <div className="w-10 h-10 rounded-lg bg-muted border shrink-0 overflow-hidden flex items-center justify-center">
                        {order.item_image_url ? (
                          <img src={order.item_image_url} alt="" className="w-full h-full object-cover" />
                        ) : order.item_type === 'course' ? (
                          <GraduationCap className="w-4 h-4 text-muted-foreground/60" />
                        ) : order.item_type === 'skill' ? (
                          <Bot className="w-4 h-4 text-orange-400" />
                        ) : (
                          <Package className="w-4 h-4 text-muted-foreground/60" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <Badge variant="secondary" className="text-[9px] px-1 py-0 uppercase font-semibold">
                          {order.item_type === 'course' ? 'Kursus' : order.item_type === 'skill' ? 'AI Skill' : 'Produk'}
                        </Badge>
                        <p className="text-xs font-bold text-foreground leading-snug line-clamp-2">
                          {order.item_title}
                        </p>
                        {accessStatus?.state === 'enrolled' && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                            Akses LMS Terbuka
                          </span>
                        )}
                        {accessStatus?.state === 'pending' && (
                          <button
                            type="button"
                            onClick={() => handleQuickEnroll(order)}
                            className="inline-flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400 font-bold hover:underline mt-0.5 bg-amber-500/10 px-1.5 py-0.5 rounded"
                          >
                            <AlertCircle className="w-3 h-3 text-amber-500 shrink-0" />
                            Buka Akses Kursus
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-muted/40 border border-border/60">
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-foreground truncate">{order.buyer_name}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{order.buyer_email}</p>
                        <a
                          href={`https://wa.me/${normalizeWhatsappNumber(order.buyer_whatsapp)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 font-mono"
                        >
                          <MessageCircle className="w-3 h-3 shrink-0" />
                          <span>{order.buyer_whatsapp}</span>
                        </a>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-black font-mono text-sm text-foreground block">
                          {formatRupiah(order.total_amount)}
                        </span>
                        {order.unique_code > 0 && (
                          <span className="text-[10px] text-muted-foreground font-mono block">
                            Unik: +{order.unique_code}
                          </span>
                        )}
                        {order.discount_amount && order.discount_amount > 0 ? (
                          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold block">
                            Hemat: -{formatRupiah(order.discount_amount)}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Mobile Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {order.item_type === 'course' && isPaid && accessStatus?.state === 'pending' && (
                      <Button
                        type="button"
                        size="sm"
                        className="h-8 text-xs font-bold gap-1 bg-primary hover:bg-primary/90 text-white flex-1"
                        onClick={() => handleQuickEnroll(order)}
                      >
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>Buka Akses</span>
                      </Button>
                    )}

                    {isPending && (
                      <Button
                        type="button"
                        size="sm"
                        className="h-8 text-xs font-bold gap-1 bg-emerald-600 hover:bg-emerald-700 text-white flex-1"
                        onClick={() => setApproveConfirmOrder(order)}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Setujui</span>
                      </Button>
                    )}

                    {isPending ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 text-xs font-semibold gap-1 border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 flex-1"
                        onClick={() => setFollowUpOrder(order)}
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-amber-500" />
                        <span>Follow Up</span>
                      </Button>
                    ) : isPaid ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 text-xs font-semibold gap-1 border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 flex-1"
                        asChild
                      >
                        <a href={getWhatsAppNotifyUrl(order)} target="_blank" rel="noopener noreferrer">
                          <MessageCircle className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Kirim Akses WA</span>
                        </a>
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 text-xs gap-1 flex-1"
                        asChild
                      >
                        <a href={getWhatsAppNotifyUrl(order)} target="_blank" rel="noopener noreferrer">
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WA</span>
                        </a>
                      </Button>
                    )}

                    {isPending && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive shrink-0"
                        onClick={() => setCancelConfirmOrder(order)}
                        title="Batalkan pesanan"
                      >
                        <XCircle className="w-4 h-4" />
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive shrink-0"
                      onClick={() => {
                        if (window.confirm(`Hapus data invoice #${order.invoice}?`)) {
                          deleteOrder(order.id);
                        }
                      }}
                      title="Hapus riwayat pesanan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Orders Table (md+) */}
        <div className="hidden md:block rounded-2xl border border-border bg-card overflow-x-auto shadow-xs">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="text-xs font-bold w-[170px]">Invoice &amp; Tanggal</TableHead>
                <TableHead className="text-xs font-bold">Data Pembeli</TableHead>
                <TableHead className="text-xs font-bold">Produk / Kursus</TableHead>
                <TableHead className="text-xs font-bold text-right">Total Tagihan</TableHead>
                <TableHead className="text-xs font-bold text-center">Status</TableHead>
                <TableHead className="text-xs font-bold text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-xs text-muted-foreground">
                    Memuat daftar pesanan...
                  </TableCell>
                </TableRow>
              ) : orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    <div className="space-y-2 max-w-xs mx-auto">
                      <ShoppingCart className="w-8 h-8 text-muted-foreground/30 mx-auto" />
                      <p className="text-xs font-medium">Belum ada data pesanan yang sesuai filter.</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => {
                  const isPaid = order.status === 'paid';
                  const isPending = order.status === 'pending';
                  const isCancelled = order.status === 'cancelled';

                  return (
                    <TableRow key={order.id} className="hover:bg-muted/30 transition-colors">
                      {/* Invoice & Date */}
                      <TableCell className="align-top py-3">
                        <div className="space-y-1">
                          <button
                            type="button"
                            onClick={() => handleCopy(order.invoice, order.id)}
                            className="font-mono text-xs font-bold text-primary hover:underline flex items-center gap-1 text-left"
                            title="Klik untuk menyalin nomor invoice"
                          >
                            <span>#{order.invoice}</span>
                            {copiedId === order.id ? (
                              <Check className="w-3 h-3 text-emerald-500" />
                            ) : (
                              <Copy className="w-3 h-3 opacity-50" />
                            )}
                          </button>
                          <span className="text-[10px] text-muted-foreground block">
                            {formatDate(order.created_at)}
                          </span>
                          {order.affiliate_code && (
                            <Badge variant="outline" className="text-[9px] px-1 py-0 border-amber-500/30 text-amber-600 bg-amber-500/5">
                              Ref: {order.affiliate_code}
                            </Badge>
                          )}
                          {order.coupon_code && (
                            <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-emerald-500/30 text-emerald-600 bg-emerald-500/5 font-mono flex items-center gap-0.5 w-fit mt-0.5">
                              <Ticket className="w-2.5 h-2.5" />
                              {order.coupon_code}
                            </Badge>
                          )}
                        </div>
                      </TableCell>

                      {/* Buyer Details */}
                      <TableCell className="align-top py-3">
                        <div className="space-y-0.5">
                          <p className="font-bold text-xs text-foreground">{order.buyer_name}</p>
                          <p className="text-[11px] text-muted-foreground">{order.buyer_email}</p>
                          <a
                            href={`https://wa.me/${order.buyer_whatsapp.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 font-mono font-medium"
                          >
                            <MessageCircle className="w-3 h-3 shrink-0" />
                            <span>{order.buyer_whatsapp}</span>
                          </a>
                        </div>
                      </TableCell>

                      {/* Item Info */}
                      <TableCell className="align-top py-3">
                        <div className="flex items-start gap-2.5 max-w-xs">
                          <div className="w-9 h-9 rounded-lg bg-muted border shrink-0 overflow-hidden flex items-center justify-center">
                            {order.item_image_url ? (
                              <img src={order.item_image_url} alt="" className="w-full h-full object-cover" />
                            ) : order.item_type === 'course' ? (
                              <GraduationCap className="w-4 h-4 text-muted-foreground/60" />
                            ) : order.item_type === 'skill' ? (
                              <Bot className="w-4 h-4 text-orange-400" />
                            ) : (
                              <Package className="w-4 h-4 text-muted-foreground/60" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <Badge variant="secondary" className="text-[9px] px-1 py-0 uppercase font-semibold">
                              {order.item_type === 'course' ? 'Kursus' : order.item_type === 'skill' ? 'AI Skill' : 'Produk'}
                            </Badge>
                            <p className="text-xs font-semibold text-foreground line-clamp-1 leading-snug">
                              {order.item_title}
                            </p>
                            {order.item_type === 'skill' && (
                              <a
                                href={`/ai-skill/${order.item_id}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[10px] text-orange-500 hover:underline mt-0.5 font-medium"
                              >
                                <ExternalLink className="w-2.5 h-2.5" /> Buka Skill
                              </a>
                            )}
                            {order.item_type === 'course' && isPaid && (() => {
                              const st = getOrderAccessStatus(order);
                              if (st?.state === 'enrolled') {
                                return (
                                  <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-1">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                                    Akses LMS Terbuka
                                  </span>
                                );
                              }
                              if (st?.state === 'pending') {
                                return (
                                  <button
                                    type="button"
                                    onClick={() => handleQuickEnroll(order)}
                                    className="inline-flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400 font-bold hover:underline mt-1 bg-amber-500/10 px-1.5 py-0.5 rounded cursor-pointer"
                                    title="Klik untuk membuka akses kursus ke akun member ini sekarang"
                                  >
                                    <AlertCircle className="w-3 h-3 text-amber-500 shrink-0" />
                                    Buka Akses Kursus
                                  </button>
                                );
                              }
                              return (
                                <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground mt-1">
                                  Belum daftar akun member
                                </span>
                              );
                            })()}
                          </div>
                        </div>
                      </TableCell>

                      {/* Total Amount & Price breakdown */}
                      <TableCell className="align-top py-3 text-right">
                        <div className="space-y-0.5">
                          <span className="font-black font-mono text-xs text-foreground block">
                            {formatRupiah(order.total_amount)}
                          </span>
                          {order.unique_code > 0 && (
                            <span className="text-[10px] text-muted-foreground font-mono block">
                              Unik: +{order.unique_code}
                            </span>
                          )}
                          {order.discount_amount && order.discount_amount > 0 ? (
                            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold block">
                              Hemat: -{formatRupiah(order.discount_amount)}
                            </span>
                          ) : null}
                        </div>
                      </TableCell>

                      {/* Status Badge */}
                      <TableCell className="align-top py-3 text-center">
                        {isPaid && (
                          <Badge className="bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                            Lunas
                          </Badge>
                        )}
                        {isPending && (
                          <Badge className="bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30 text-[10px] font-bold">
                            Pending
                          </Badge>
                        )}
                        {isCancelled && (
                          <Badge variant="outline" className="text-[10px] text-muted-foreground">
                            Batal
                          </Badge>
                        )}
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="align-top py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Quick Enroll Button if course is paid but enrollment pending */}
                          {order.item_type === 'course' && isPaid && getOrderAccessStatus(order)?.state === 'pending' && (
                            <Button
                              type="button"
                              size="sm"
                              className="h-7 text-xs font-bold gap-1 bg-primary hover:bg-primary/90 text-white shadow-xs px-2"
                              onClick={() => handleQuickEnroll(order)}
                              title="Buka akses kursus LMS ke akun member ini sekarang"
                            >
                              <GraduationCap className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Buka Akses</span>
                            </Button>
                          )}

                          {/* Approve Button */}
                          {isPending && (
                            <Button
                              type="button"
                              size="sm"
                              className="h-7 text-xs font-bold gap-1 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs px-2.5"
                              onClick={() => setApproveConfirmOrder(order)}
                              title="Tandai pesanan lunas & berikan akses materi"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Setujui</span>
                            </Button>
                          )}

                          {/* Action WhatsApp: Follow Up Modal (Pending) vs Kirim Akses WA (Paid) */}
                          {isPending ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-7 text-xs font-semibold gap-1 border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 hover:text-amber-700 dark:hover:text-amber-300 px-2 sm:px-2.5 shadow-2xs"
                              onClick={() => setFollowUpOrder(order)}
                              title="Buka menu Follow Up WhatsApp Multi-Tahap (1 Jam, 24 Jam, 48 Jam)"
                            >
                              <MessageCircle className="w-3.5 h-3.5 text-amber-500" />
                              <span>Follow Up</span>
                            </Button>
                          ) : isPaid ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-7 text-xs font-semibold gap-1 border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 px-2 sm:px-2.5"
                              asChild
                              title="Kirim konfirmasi lunas & link akses login via WhatsApp"
                            >
                              <a href={getWhatsAppNotifyUrl(order)} target="_blank" rel="noopener noreferrer">
                                <MessageCircle className="w-3.5 h-3.5 text-emerald-500" />
                                <span className="hidden sm:inline">Kirim Akses WA</span>
                                <span className="sm:hidden">WA</span>
                              </a>
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-7 text-xs gap-1 border-border text-muted-foreground hover:bg-muted px-2"
                              asChild
                              title="Hubungi pembeli via WhatsApp"
                            >
                              <a href={getWhatsAppNotifyUrl(order)} target="_blank" rel="noopener noreferrer">
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>WA</span>
                              </a>
                            </Button>
                          )}

                          {/* Cancel Button */}
                          {isPending && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                              onClick={() => setCancelConfirmOrder(order)}
                              title="Batalkan pesanan"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                            </Button>
                          )}

                          {/* Delete Button */}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                            onClick={() => {
                              if (window.confirm(`Hapus data invoice #${order.invoice}?`)) {
                                deleteOrder(order.id);
                              }
                            }}
                            title="Hapus riwayat pesanan ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* MODAL KONFIRMASI APPROVE (SETUJUI LUNAS) */}
      <Dialog open={!!approveConfirmOrder} onOpenChange={(open) => !open && setApproveConfirmOrder(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              <span>Verifikasi Pembayaran &amp; Buka Akses</span>
            </DialogTitle>
            <DialogDescription className="text-xs pt-1 leading-relaxed">
              Apakah Anda yakin ingin menandai invoice{' '}
              <strong className="text-foreground">#{approveConfirmOrder?.invoice}</strong> ({approveConfirmOrder?.item_title}) sebagai <strong>LUNAS</strong>?
            </DialogDescription>
          </DialogHeader>

          <div className="p-3.5 rounded-xl bg-muted/50 border border-border text-xs space-y-1.5 my-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Pembeli:</span>
              <strong className="text-foreground">{approveConfirmOrder?.buyer_name}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Nominal Tagihan:</span>
              <strong className="text-primary font-mono">{formatRupiah(approveConfirmOrder?.total_amount || 0)}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Item:</span>
              <span className="text-foreground">{approveConfirmOrder?.item_title}</span>
            </div>
            {approveConfirmOrder?.item_type === 'course' && (
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold pt-1 border-t">
                ✓ Akun siswa akan otomatis didaftarkan ke kursus LMS ini.
              </p>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setApproveConfirmOrder(null)}
              className="text-xs h-9"
            >
              Batal
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={isApproving}
              onClick={handleConfirmApprove}
              className="text-xs h-9 font-bold bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isApproving ? 'Memproses...' : 'Ya, Setujui & Beri Akses'}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MODAL KONFIRMASI BATAL */}
      <Dialog open={!!cancelConfirmOrder} onOpenChange={(open) => !open && setCancelConfirmOrder(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base text-destructive">
              <XCircle className="w-5 h-5 text-destructive" />
              <span>Batalkan Pesanan</span>
            </DialogTitle>
            <DialogDescription className="text-xs pt-1">
              Apakah Anda yakin ingin membatalkan pesanan #{cancelConfirmOrder?.invoice}?
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCancelConfirmOrder(null)}
              className="text-xs h-9"
            >
              Kembali
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={isCancelling}
              onClick={handleConfirmCancel}
              className="text-xs h-9 font-bold"
            >
              {isCancelling ? 'Membatalkan...' : 'Ya, Batalkan Pesanan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* MODAL SALIN SQL TRIGGER */}
      <Dialog open={sqlModalOpen} onOpenChange={setSqlModalOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Database className="w-5 h-5 text-primary" />
              <span>Skrip SQL Trigger Auto-Aktivasi Kursus LMS (Opsional)</span>
            </DialogTitle>
            <DialogDescription className="text-xs pt-1 leading-relaxed">
              Sistem web saat ini sudah <strong>otomatis mengaktifkan akses kursus</strong> via aplikasi saat admin menyetujui pesanan.
              Jika Anda ingin aktivasi berjalan otomatis di level database PostgreSQL Supabase secara permanen, jalankan skrip SQL di bawah ini pada SQL Editor Supabase Anda.
            </DialogDescription>
          </DialogHeader>

          <div className="relative flex-1 min-h-0 my-2">
            <pre className="p-3.5 bg-muted/70 border rounded-xl text-xs font-mono overflow-auto max-h-[300px] whitespace-pre text-muted-foreground select-all leading-relaxed">
              {`-- Trigger Auto-Enroll Kursus LMS Otomatis Saat Pembayaran Lunas
-- Jalankan di SQL Editor Supabase: https://supabase.com/dashboard/project/vcdetvaxofphwdcsecos/sql

CREATE OR REPLACE FUNCTION public.handle_order_course_auto_enroll()
RETURNS TRIGGER AS $$
DECLARE
  v_user_id UUID;
BEGIN
  IF NEW.status = 'paid' AND NEW.item_type = 'course' AND NEW.item_id IS NOT NULL THEN
    IF NEW.user_id IS NOT NULL THEN
      v_user_id := NEW.user_id;
    ELSE
      SELECT id INTO v_user_id FROM auth.users WHERE LOWER(TRIM(email)) = LOWER(TRIM(NEW.buyer_email)) LIMIT 1;
      IF v_user_id IS NOT NULL THEN
        NEW.user_id := v_user_id;
      END IF;
    END IF;

    IF v_user_id IS NOT NULL THEN
      INSERT INTO public.lms_enrollments (user_id, course_id)
      VALUES (v_user_id, NEW.item_id)
      ON CONFLICT (user_id, course_id) DO NOTHING;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_order_course_auto_enroll ON public.orders;
CREATE TRIGGER trg_order_course_auto_enroll
  BEFORE INSERT OR UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_order_course_auto_enroll();`}
            </pre>
          </div>

          <DialogFooter className="gap-2 sm:justify-between items-center">
            <span className="text-[11px] text-muted-foreground">
              Tersimpan juga di file <code>create_auto_enroll_triggers.sql</code>
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSqlModalOpen(false)}
                className="text-xs h-9"
              >
                Tutup
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  const sql = `CREATE OR REPLACE FUNCTION public.handle_order_course_auto_enroll()
RETURNS TRIGGER AS $$
DECLARE
  v_user_id UUID;
BEGIN
  IF NEW.status = 'paid' AND NEW.item_type = 'course' AND NEW.item_id IS NOT NULL THEN
    IF NEW.user_id IS NOT NULL THEN
      v_user_id := NEW.user_id;
    ELSE
      SELECT id INTO v_user_id FROM auth.users WHERE LOWER(TRIM(email)) = LOWER(TRIM(NEW.buyer_email)) LIMIT 1;
      IF v_user_id IS NOT NULL THEN
        NEW.user_id := v_user_id;
      END IF;
    END IF;

    IF v_user_id IS NOT NULL THEN
      INSERT INTO public.lms_enrollments (user_id, course_id)
      VALUES (v_user_id, NEW.item_id)
      ON CONFLICT (user_id, course_id) DO NOTHING;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_order_course_auto_enroll ON public.orders;
CREATE TRIGGER trg_order_course_auto_enroll
  BEFORE INSERT OR UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_order_course_auto_enroll();`;
                  navigator.clipboard.writeText(sql);
                  toast.success('Skrip SQL berhasil disalin ke clipboard!');
                }}
                className="text-xs h-9 font-bold bg-primary text-primary-foreground gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Salin Skrip SQL</span>
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MODAL FOLLOW UP WHATSAPP MULTI-TAHAP */}
      <OrderFollowUpModal
        isOpen={!!followUpOrder}
        onClose={() => setFollowUpOrder(null)}
        order={followUpOrder}
        paymentSettings={paymentSettings}
      />
    </AdminLayout>
  );
}
