import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Order, OrderStatus } from '@/types/orders';
import { incrementCouponUsage } from '@/hooks/useCoupons';
import { toast } from 'sonner';

/**
 * Generate invoice string: INV-YYYYMMDD-XXXX
 */
export function generateInvoiceCode(): string {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `INV-${dateStr}-${randomStr}`;
}

/**
 * Generate 3-digit unique code for bank transfer reconciliation (100 - 999)
 */
export function generateUniqueCode(): number {
  return Math.floor(100 + Math.random() * 899);
}

// Local storage fallback helpers
function getLocalOrders(): Order[] {
  try {
    const raw = localStorage.getItem('local_orders_data');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalOrders(orders: Order[]): void {
  try {
    localStorage.setItem('local_orders_data', JSON.stringify(orders));
  } catch {}
}

/**
 * Helper to resolve member user_id from their email address via admin-manage-members Edge Function
 */
export async function findMemberUserIdByEmail(email: string): Promise<string | null> {
  if (!email) return null;
  const cleanEmail = email.toLowerCase().trim();
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      const baseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://vcdetvaxofphwdcsecos.supabase.co';
      const res = await fetch(
        `${baseUrl}/functions/v1/admin-manage-members`,
        {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      if (res.ok) {
        const text = await res.text();
        if (text && (text.startsWith('[') || text.startsWith('{'))) {
          const members = JSON.parse(text);
          const found = (Array.isArray(members) ? members : []).find(
            (m: any) => m.email && m.email.toLowerCase().trim() === cleanEmail
          );
          if (found?.user_id) return found.user_id;
        }
      }
    }
  } catch (e) {
    console.warn('Could not lookup member by email:', e);
  }
  return null;
}

/**
 * Helper to safely enroll a user in a course
 */
export async function enrollUserInCourse(userId: string, courseId: string): Promise<boolean> {
  if (!userId || !courseId) return false;
  try {
    const { data: existing } = await supabase
      .from('lms_enrollments')
      .select('id')
      .eq('user_id', userId)
      .eq('course_id', courseId)
      .maybeSingle();

    if (!existing) {
      const { error } = await supabase.from('lms_enrollments').insert({
        user_id: userId,
        course_id: courseId,
      } as any);
      if (error) {
        console.warn('Enrollment insert error:', error.message);
        return false;
      }
    }
    return true;
  } catch (e: any) {
    console.warn('Enrollment exception:', e.message);
    return false;
  }
}

export function useOrders(statusFilter?: string, searchKeyword?: string) {
  const queryClient = useQueryClient();

  const ordersQuery = useQuery({
    queryKey: ['admin-orders', statusFilter, searchKeyword],
    queryFn: async (): Promise<Order[]> => {
      let remoteOrders: Order[] = [];
      try {
        let query = (supabase as any)
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });

        if (statusFilter && statusFilter !== 'all') {
          query = query.eq('status', statusFilter);
        }

        const { data, error } = await query;
        if (!error && data) {
          remoteOrders = data;
        }
      } catch (err) {
        console.warn('Orders table not yet synced to Supabase, reading local cache:', err);
      }

      // Merge with local orders fallback to ensure no orders are lost
      const local = getLocalOrders();
      const combinedMap = new Map<string, Order>();

      remoteOrders.forEach((o) => combinedMap.set(o.id || o.invoice, o));
      local.forEach((o) => {
        if (!combinedMap.has(o.id || o.invoice)) {
          combinedMap.set(o.id || o.invoice, o);
        }
      });

      let list = Array.from(combinedMap.values()).sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      if (statusFilter && statusFilter !== 'all') {
        list = list.filter((o) => o.status === statusFilter);
      }

      if (searchKeyword && searchKeyword.trim()) {
        const q = searchKeyword.toLowerCase().trim();
        list = list.filter(
          (o) =>
            o.invoice.toLowerCase().includes(q) ||
            o.buyer_name.toLowerCase().includes(q) ||
            o.buyer_email.toLowerCase().includes(q) ||
            o.buyer_whatsapp.includes(q) ||
            o.item_title.toLowerCase().includes(q)
        );
      }

      return list;
    },
    staleTime: 10 * 1000,
  });

  // Approve Order
  const approveMutation = useMutation({
    mutationFn: async (order: Order) => {
      const now = new Date().toISOString();

      // 1. Grant Access first if it's a course: match member by email or user_id
      let targetUserId = order.user_id;

      if (order.item_type === 'course' && order.item_id) {
        if (!targetUserId && order.buyer_email) {
          targetUserId = await findMemberUserIdByEmail(order.buyer_email);
        }

        if (targetUserId) {
          await enrollUserInCourse(targetUserId, order.item_id);
        }
      }

      // 2. Update order status to 'paid' (and link user_id if newly found)
      let rpcSuccess = false;
      try {
        const { data, error: rpcError } = await (supabase as any).rpc('admin_approve_order', {
          p_order_id: order.id,
        });
        if (!rpcError && data && (data.success || data === true)) {
          rpcSuccess = true;
          if (data.user_id) targetUserId = data.user_id;
        }
      } catch {
        // RPC might not exist yet, will fallback to direct update
      }

      if (!rpcSuccess) {
        const updatePayload: Record<string, any> = {
          status: 'paid',
          paid_at: now,
          updated_at: now,
        };
        if (targetUserId) {
          updatePayload.user_id = targetUserId;
        }

        const { error } = await (supabase as any)
          .from('orders')
          .update(updatePayload)
          .eq('id', order.id);

        if (error) {
          console.error('Failed to update order status in Supabase:', error);
          throw new Error(
            error.message.includes('permission denied') || error.code === '42501'
              ? 'Izin database ditolak (403 Forbidden). Silakan jalankan script SQL perbaikan izin di Supabase SQL Editor.'
              : (error.message || 'Gagal memperbarui status di Supabase')
          );
        }
      }

      // Update in local orders
      const local = getLocalOrders().map((o) =>
        o.id === order.id
          ? {
              ...o,
              status: 'paid' as OrderStatus,
              paid_at: now,
              user_id: targetUserId || o.user_id,
            }
          : o
      );
      saveLocalOrders(local);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-order-notifications'] });
      queryClient.invalidateQueries({ queryKey: ['admin-lms-enrollments'] });
      queryClient.invalidateQueries({ queryKey: ['admin-members'] });
      queryClient.invalidateQueries({ queryKey: ['lms-my-enrollments'] });
      toast.success('Pesanan berhasil disetujui (LUNAS) & akses kursus otomatis diaktifkan!');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Gagal menyetujui pesanan');
    },
  });

  // Cancel Order
  const cancelMutation = useMutation({
    mutationFn: async (orderId: string) => {
      const now = new Date().toISOString();
      const { error } = await (supabase as any)
        .from('orders')
        .update({ status: 'cancelled', updated_at: now })
        .eq('id', orderId);

      if (error) {
        console.error('Failed to cancel order:', error);
        throw new Error(error.message || 'Gagal membatalkan pesanan di database');
      }

      const local = getLocalOrders().map((o) =>
        o.id === orderId ? { ...o, status: 'cancelled' as OrderStatus, updated_at: now } : o
      );
      saveLocalOrders(local);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-order-notifications'] });
      toast.info('Pesanan telah dibatalkan');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Gagal membatalkan pesanan');
    },
  });

  // Delete Order
  const deleteMutation = useMutation({
    mutationFn: async (orderId: string) => {
      const { error } = await (supabase as any).from('orders').delete().eq('id', orderId);
      if (error) {
        console.error('Failed to delete order:', error);
        throw new Error(error.message || 'Gagal menghapus data pesanan di database');
      }

      const local = getLocalOrders().filter((o) => o.id !== orderId);
      saveLocalOrders(local);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-order-notifications'] });
      toast.success('Data pesanan berhasil dihapus');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Gagal menghapus pesanan');
    },
  });

  return {
    orders: ordersQuery.data || [],
    isLoading: ordersQuery.isLoading,
    refetch: ordersQuery.refetch,
    approveOrder: approveMutation.mutate,
    isApproving: approveMutation.isPending,
    cancelOrder: cancelMutation.mutate,
    isCancelling: cancelMutation.isPending,
    deleteOrder: deleteMutation.mutate,
    isDeleting: deleteMutation.isPending,
  };
}

/**
 * Hook for creating an order at checkout
 */
export function useCreateOrder() {
  const queryClient = useQueryClient();

  const createOrderMutation = useMutation({
    mutationFn: async (input: {
      buyer_name: string;
      buyer_email: string;
      buyer_whatsapp: string;
      item_type: 'course' | 'product' | 'skill' | 'bundle';
      item_id: string;
      item_title: string;
      item_image_url?: string | null;
      original_price?: number;
      price: number;
      coupon_code?: string;
      discount_amount?: number;
      payment_method?: 'manual_transfer' | 'qris';
      notes?: string;
      affiliate_code?: string;
      user_id?: string | null;
    }): Promise<Order> => {
      const invoice = generateInvoiceCode();
      const isFree = input.price <= 0;
      const uniqueCode = isFree ? 0 : generateUniqueCode();
      const totalAmount = isFree ? 0 : input.price + uniqueCode;
      const status: OrderStatus = isFree ? 'paid' : 'pending';
      const now = new Date().toISOString();

      const newOrder: Order = {
        id: crypto.randomUUID(),
        invoice,
        user_id: input.user_id || null,
        buyer_name: input.buyer_name.trim(),
        buyer_email: input.buyer_email.trim().toLowerCase(),
        buyer_whatsapp: input.buyer_whatsapp.trim(),
        item_type: input.item_type,
        item_id: input.item_id,
        item_title: input.item_title,
        item_image_url: input.item_image_url || null,
        original_price: input.original_price || input.price,
        price: input.price,
        coupon_code: input.coupon_code || null,
        discount_amount: input.discount_amount || 0,
        unique_code: uniqueCode,
        total_amount: totalAmount,
        payment_method: input.payment_method || 'manual_transfer',
        status,
        notes: input.notes || null,
        affiliate_code: input.affiliate_code || null,
        created_at: now,
        updated_at: now,
        paid_at: isFree ? now : null,
      };

      // Try inserting into Supabase orders table (without select() representation to avoid guest RLS blocking)
      try {
        const { error } = await (supabase as any)
          .from('orders')
          .insert([newOrder]);

        if (!error) {
          // If free and course, enroll user immediately
          if (isFree && input.item_type === 'course' && input.user_id) {
            try {
              await supabase.from('lms_enrollments').insert({
                user_id: input.user_id,
                course_id: input.item_id,
              } as any);
            } catch {}
          }
          if (input.coupon_code) {
            try {
              incrementCouponUsage(input.coupon_code);
            } catch {}
          }
          const local = getLocalOrders();
          saveLocalOrders([newOrder, ...local.filter(o => o.invoice !== newOrder.invoice)]);
          return newOrder;
        } else {
          console.warn('Supabase order insert returned error, using local fallback:', error);
        }
      } catch (err) {
        console.warn('Orders table not ready in Supabase, using local order:', err);
      }

      // Local fallback
      const local = getLocalOrders();
      saveLocalOrders([newOrder, ...local.filter(o => o.invoice !== newOrder.invoice)]);

      if (input.coupon_code) {
        try {
          incrementCouponUsage(input.coupon_code);
        } catch {}
      }

      // If free and user logged in, enroll
      if (isFree && input.item_type === 'course' && input.user_id) {
        try {
          await supabase.from('lms_enrollments').insert({
            user_id: input.user_id,
            course_id: input.item_id,
          } as any);
        } catch {}
      }

      return newOrder;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-order-notifications'] });
      queryClient.invalidateQueries({ queryKey: ['lms-my-enrollments'] });
      queryClient.invalidateQueries({ queryKey: ['admin-lms-enrollments'] });
      if (typeof window !== 'undefined') {
        try {
          window.dispatchEvent(new CustomEvent('new-order-created', { detail: data }));
        } catch {}
      }
    },
  });

  return {
    createOrder: createOrderMutation.mutateAsync,
    isCreating: createOrderMutation.isPending,
  };
}
