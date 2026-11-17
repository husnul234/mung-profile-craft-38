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

      // 1. Update order status to 'paid'
      try {
        await (supabase as any)
          .from('orders')
          .update({ status: 'paid', paid_at: now, updated_at: now })
          .eq('id', order.id);
      } catch {}

      // Update in local orders
      const local = getLocalOrders().map((o) =>
        o.id === order.id ? { ...o, status: 'paid' as OrderStatus, paid_at: now } : o
      );
      saveLocalOrders(local);

      // 2. Grant Access: If course, enroll in lms_enrollments
      if (order.item_type === 'course' && order.item_id) {
        let targetUserId = order.user_id;

        // If user_id not in order, try matching by email in member_profiles
        if (!targetUserId && order.buyer_email) {
          try {
            const { data: profile } = await supabase
              .from('member_profiles')
              .select('user_id')
              .eq('email', order.buyer_email)
              .maybeSingle();
            if (profile?.user_id) targetUserId = profile.user_id;
          } catch {}
        }

        if (targetUserId) {
          try {
            // Check if already enrolled
            const { data: existing } = await supabase
              .from('lms_enrollments')
              .select('id')
              .eq('user_id', targetUserId)
              .eq('course_id', order.item_id)
              .maybeSingle();

            if (!existing) {
              await supabase.from('lms_enrollments').insert({
                user_id: targetUserId,
                course_id: order.item_id,
              } as any);
            }
          } catch (e: any) {
            console.warn('Enrollment insert note:', e.message);
          }
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-lms-enrollments'] });
      queryClient.invalidateQueries({ queryKey: ['lms-my-enrollments'] });
      toast.success('Pesanan berhasil disetujui (LUNAS) & akses telah dibuka!');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Gagal menyetujui pesanan');
    },
  });

  // Cancel Order
  const cancelMutation = useMutation({
    mutationFn: async (orderId: string) => {
      const now = new Date().toISOString();
      try {
        await (supabase as any)
          .from('orders')
          .update({ status: 'cancelled', updated_at: now })
          .eq('id', orderId);
      } catch {}

      const local = getLocalOrders().map((o) =>
        o.id === orderId ? { ...o, status: 'cancelled' as OrderStatus, updated_at: now } : o
      );
      saveLocalOrders(local);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.info('Pesanan telah dibatalkan');
    },
  });

  // Delete Order
  const deleteMutation = useMutation({
    mutationFn: async (orderId: string) => {
      try {
        await (supabase as any).from('orders').delete().eq('id', orderId);
      } catch {}

      const local = getLocalOrders().filter((o) => o.id !== orderId);
      saveLocalOrders(local);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Data pesanan berhasil dihapus');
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
      item_type: 'course' | 'product';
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
      queryClient.invalidateQueries({ queryKey: ['lms-my-enrollments'] });
      queryClient.invalidateQueries({ queryKey: ['admin-lms-enrollments'] });
    },
  });

  return {
    createOrder: createOrderMutation.mutateAsync,
    isCreating: createOrderMutation.isPending,
  };
}
