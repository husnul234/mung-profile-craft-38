import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Coupon, DiscountType, CouponApplicableTo } from '@/types/orders';
import { toast } from 'sonner';

const COUPONS_STORAGE_KEY = 'app_coupons_cache';

const DEFAULT_COUPONS: Coupon[] = [
  {
    id: 'coupon-sample-1',
    code: 'HEMAT20',
    name: 'Diskon Spesial 20%',
    discount_type: 'percentage',
    discount_value: 20,
    max_discount_amount: 50000,
    min_purchase_amount: 50000,
    max_uses: 100,
    used_count: 5,
    start_date: null,
    end_date: null,
    applicable_to: 'all',
    specific_item_id: null,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'coupon-sample-2',
    code: 'POTONG50K',
    name: 'Potongan Rp 50.000',
    discount_type: 'fixed',
    discount_value: 50000,
    max_discount_amount: null,
    min_purchase_amount: 100000,
    max_uses: 50,
    used_count: 2,
    start_date: null,
    end_date: null,
    applicable_to: 'all',
    specific_item_id: null,
    is_active: true,
    created_at: new Date().toISOString(),
  },
];

function getStoredCoupons(): Coupon[] {
  try {
    const raw = localStorage.getItem(COUPONS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(COUPONS_STORAGE_KEY, JSON.stringify(DEFAULT_COUPONS));
      return DEFAULT_COUPONS;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_COUPONS;
  }
}

function saveStoredCoupons(coupons: Coupon[]) {
  try {
    localStorage.setItem(COUPONS_STORAGE_KEY, JSON.stringify(coupons));
  } catch (e) {
    console.error('Failed to save coupons to local cache', e);
  }
}

export function useCoupons() {
  return useQuery<Coupon[]>({
    queryKey: ['coupons'],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from('coupons' as any)
          .select('*')
          .order('created_at', { ascending: false });

        if (error || !data) {
          return getStoredCoupons();
        }

        const formatted: Coupon[] = (data as any[]).map(c => ({
          id: c.id,
          code: c.code,
          name: c.name,
          discount_type: c.discount_type as DiscountType,
          discount_value: Number(c.discount_value || 0),
          max_discount_amount: c.max_discount_amount ? Number(c.max_discount_amount) : null,
          min_purchase_amount: c.min_purchase_amount ? Number(c.min_purchase_amount) : null,
          max_uses: c.max_uses ? Number(c.max_uses) : null,
          used_count: Number(c.used_count || 0),
          start_date: c.start_date,
          end_date: c.end_date,
          applicable_to: c.applicable_to as CouponApplicableTo,
          specific_item_id: c.specific_item_id || null,
          specific_item_ids: Array.isArray(c.specific_item_ids) ? c.specific_item_ids : (c.specific_item_id ? [c.specific_item_id] : []),
          specific_item_name: c.specific_item_name || null,
          is_active: c.is_active !== false,
          created_at: c.created_at,
          updated_at: c.updated_at,
        }));

        saveStoredCoupons(formatted);
        return formatted;
      } catch (e) {
        return getStoredCoupons();
      }
    },
    staleTime: 1000 * 30,
  });
}

export interface CouponValidationResult {
  valid: boolean;
  message?: string;
  coupon?: Coupon;
  discountAmount: number;
  finalPrice: number;
}

export function validateCouponCode(
  coupons: Coupon[],
  rawCode: string,
  currentPrice: number,
  itemType: 'course' | 'product',
  itemId?: string
): CouponValidationResult {
  const cleanCode = (rawCode || '').trim().toUpperCase();

  if (!cleanCode) {
    return { valid: false, message: 'Masukkan kode kupon', discountAmount: 0, finalPrice: currentPrice };
  }

  const coupon = coupons.find(c => c.code.trim().toUpperCase() === cleanCode);

  if (!coupon) {
    return { valid: false, message: `Kode kupon "${cleanCode}" tidak ditemukan`, discountAmount: 0, finalPrice: currentPrice };
  }

  if (!coupon.is_active) {
    return { valid: false, message: `Kupon "${cleanCode}" sudah tidak aktif`, discountAmount: 0, finalPrice: currentPrice };
  }

  const now = new Date();

  if (coupon.start_date) {
    const startDate = new Date(coupon.start_date);
    if (now < startDate) {
      return { valid: false, message: `Kupon belum mulai berlaku (mulai ${startDate.toLocaleDateString('id-ID')})`, discountAmount: 0, finalPrice: currentPrice };
    }
  }

  if (coupon.end_date) {
    const endDate = new Date(coupon.end_date);
    if (now > endDate) {
      return { valid: false, message: `Kupon telah kedaluwarsa pada ${endDate.toLocaleDateString('id-ID')}`, discountAmount: 0, finalPrice: currentPrice };
    }
  }

  if (coupon.max_uses && coupon.used_count >= coupon.max_uses) {
    return { valid: false, message: `Kuota penggunaan kupon ini telah habis (${coupon.max_uses}/${coupon.max_uses})`, discountAmount: 0, finalPrice: currentPrice };
  }

  if (coupon.min_purchase_amount && currentPrice < coupon.min_purchase_amount) {
    const minRp = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(coupon.min_purchase_amount);
    return { valid: false, message: `Minimal belanja untuk kupon ini adalah ${minRp}`, discountAmount: 0, finalPrice: currentPrice };
  }

  if (coupon.applicable_to === 'course' && itemType !== 'course') {
    return { valid: false, message: 'Kupon ini khusus untuk Kursus Online, tidak dapat digunakan untuk produk ini', discountAmount: 0, finalPrice: currentPrice };
  }

  if (coupon.applicable_to === 'product' && itemType !== 'product') {
    return { valid: false, message: 'Kupon ini khusus untuk Produk Digital, tidak dapat digunakan untuk kelas ini', discountAmount: 0, finalPrice: currentPrice };
  }

  // Check specific item restriction
  if (coupon.specific_item_id && itemId && coupon.specific_item_id !== itemId) {
    const targetLabel = coupon.specific_item_name ? ` "${coupon.specific_item_name}"` : (coupon.applicable_to === 'course' ? ' kursus tertentu' : ' produk tertentu');
    return { valid: false, message: `Kupon "${coupon.code}" hanya berlaku khusus untuk${targetLabel}`, discountAmount: 0, finalPrice: currentPrice };
  }

  if (coupon.specific_item_ids && coupon.specific_item_ids.length > 0 && itemId && !coupon.specific_item_ids.includes(itemId)) {
    const targetLabel = coupon.specific_item_name ? ` "${coupon.specific_item_name}"` : ' item tertentu pilihan';
    return { valid: false, message: `Kupon "${coupon.code}" tidak berlaku untuk item ini (khusus${targetLabel})`, discountAmount: 0, finalPrice: currentPrice };
  }

  let discount = 0;
  if (coupon.discount_type === 'percentage') {
    discount = Math.round((currentPrice * coupon.discount_value) / 100);
    if (coupon.max_discount_amount && discount > coupon.max_discount_amount) {
      discount = coupon.max_discount_amount;
    }
  } else {
    discount = Math.round(coupon.discount_value);
  }

  discount = Math.min(discount, currentPrice);
  const finalPrice = Math.max(0, currentPrice - discount);

  return {
    valid: true,
    message: `Kupon "${coupon.code}" aktif! Hemat ${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(discount)}`,
    coupon,
    discountAmount: discount,
    finalPrice,
  };
}

export function useCreateCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: Omit<Coupon, 'id' | 'used_count' | 'created_at' | 'updated_at'>) => {
      const cleanCode = payload.code.trim().toUpperCase();

      const newCoupon: Coupon = {
        id: 'coupon-' + Date.now(),
        ...payload,
        code: cleanCode,
        used_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      try {
        const { data, error } = await supabase
          .from('coupons' as any)
          .insert({
            code: cleanCode,
            name: payload.name,
            discount_type: payload.discount_type,
            discount_value: payload.discount_value,
            max_discount_amount: payload.max_discount_amount || null,
            min_purchase_amount: payload.min_purchase_amount || 0,
            max_uses: payload.max_uses || null,
            start_date: payload.start_date || null,
            end_date: payload.end_date || null,
            applicable_to: payload.applicable_to || 'all',
            specific_item_id: payload.specific_item_id || null,
            specific_item_name: payload.specific_item_name || null,
            is_active: payload.is_active,
          })
          .select()
          .maybeSingle();

        if (error) {
          console.warn('Could not save coupon to Supabase, falling back to local cache', error);
        } else if (data) {
          newCoupon.id = (data as any).id;
        }
      } catch (err) {
        console.warn('Supabase insert failed, using local cache', err);
      }

      const existing = getStoredCoupons();
      saveStoredCoupons([newCoupon, ...existing.filter(c => c.code !== cleanCode)]);

      return newCoupon;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      toast.success('Kupon baru berhasil dibuat!');
    },
    onError: (err: any) => {
      toast.error('Gagal membuat kupon: ' + err.message);
    },
  });
}

export function useUpdateCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: Partial<Coupon> & { id: string }) => {
      try {
        const updatePayload: Record<string, any> = { ...payload };
        if (updatePayload.code) updatePayload.code = updatePayload.code.trim().toUpperCase();

        const { error } = await supabase
          .from('coupons' as any)
          .update(updatePayload)
          .eq('id', payload.id);

        if (error) console.warn('Supabase update failed:', error);
      } catch (e) {
        console.warn('Update error', e);
      }

      const existing = getStoredCoupons();
      const updated = existing.map(c => (c.id === payload.id ? { ...c, ...payload, updated_at: new Date().toISOString() } : c));
      saveStoredCoupons(updated);

      return payload;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      toast.success('Kupon berhasil diperbarui!');
    },
    onError: (err: any) => {
      toast.error('Gagal memperbarui kupon: ' + err.message);
    },
  });
}

export function useDeleteCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      try {
        const { error } = await supabase
          .from('coupons' as any)
          .delete()
          .eq('id', id);

        if (error) console.warn('Supabase delete failed:', error);
      } catch (e) {
        console.warn('Delete error', e);
      }

      const existing = getStoredCoupons();
      saveStoredCoupons(existing.filter(c => c.id !== id));
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      toast.success('Kupon berhasil dihapus!');
    },
    onError: (err: any) => {
      toast.error('Gagal menghapus kupon: ' + err.message);
    },
  });
}

export function incrementCouponUsage(code: string) {
  const clean = (code || '').trim().toUpperCase();
  if (!clean) return;

  const existing = getStoredCoupons();
  const updated = existing.map(c => {
    if (c.code === clean) {
      return { ...c, used_count: (c.used_count || 0) + 1 };
    }
    return c;
  });
  saveStoredCoupons(updated);

  // Background update to Supabase
  supabase
    .rpc('increment_coupon_usage' as any, { coupon_code: clean })
    .catch(() => {
      // Fallback update
      const target = updated.find(c => c.code === clean);
      if (target) {
        supabase.from('coupons' as any).update({ used_count: target.used_count }).eq('code', clean);
      }
    });
}
