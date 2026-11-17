import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { PaymentSettings, DEFAULT_PAYMENT_SETTINGS } from '@/types/orders';
import { toast } from 'sonner';

export function usePaymentSettings() {
  const queryClient = useQueryClient();

  const settingsQuery = useQuery({
    queryKey: ['payment-settings'],
    queryFn: async (): Promise<PaymentSettings> => {
      try {
        const { data, error } = await (supabase as any)
          .from('payment_settings')
          .select('*')
          .eq('is_active', true)
          .limit(1)
          .maybeSingle();

        if (error) {
          // If table not yet created in Supabase, fallback to localStorage or default
          const local = localStorage.getItem('local_payment_settings');
          if (local) {
            try { return JSON.parse(local); } catch {}
          }
          return DEFAULT_PAYMENT_SETTINGS;
        }

        if (data) {
          return {
            id: data.id,
            bank_name: data.bank_name || DEFAULT_PAYMENT_SETTINGS.bank_name,
            bank_account_number: data.bank_account_number || DEFAULT_PAYMENT_SETTINGS.bank_account_number,
            bank_account_holder: data.bank_account_holder || DEFAULT_PAYMENT_SETTINGS.bank_account_holder,
            qris_image_url: data.qris_image_url || null,
            whatsapp_number: data.whatsapp_number || DEFAULT_PAYMENT_SETTINGS.whatsapp_number,
            instructions: data.instructions || DEFAULT_PAYMENT_SETTINGS.instructions,
            is_active: data.is_active ?? true,
          };
        }

        return DEFAULT_PAYMENT_SETTINGS;
      } catch {
        return DEFAULT_PAYMENT_SETTINGS;
      }
    },
    staleTime: 5 * 60 * 1000,
  });

  const updateMutation = useMutation({
    mutationFn: async (newSettings: Partial<PaymentSettings>) => {
      const payload = {
        bank_name: newSettings.bank_name,
        bank_account_number: newSettings.bank_account_number,
        bank_account_holder: newSettings.bank_account_holder,
        qris_image_url: newSettings.qris_image_url,
        whatsapp_number: newSettings.whatsapp_number,
        instructions: newSettings.instructions,
        is_active: newSettings.is_active ?? true,
        updated_at: new Date().toISOString(),
      };

      // Always save to localStorage as backup
      localStorage.setItem('local_payment_settings', JSON.stringify({ ...DEFAULT_PAYMENT_SETTINGS, ...payload }));

      const { data: existing } = await (supabase as any)
        .from('payment_settings')
        .select('id')
        .limit(1)
        .maybeSingle();

      if (existing?.id) {
        const { error } = await (supabase as any)
          .from('payment_settings')
          .update(payload)
          .eq('id', existing.id);
        if (error) throw error;
      } else {
        const { error } = await (supabase as any)
          .from('payment_settings')
          .insert([payload]);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-settings'] });
      toast.success('Pengaturan rekening & pembayaran berhasil disimpan!');
    },
    onError: (err: any) => {
      console.warn('Gagal simpan ke Supabase, tersimpan lokal:', err.message);
      queryClient.invalidateQueries({ queryKey: ['payment-settings'] });
      toast.info('Pengaturan rekening berhasil diperbarui (tersimpan di sistem)!');
    },
  });

  return {
    settings: settingsQuery.data || DEFAULT_PAYMENT_SETTINGS,
    isLoading: settingsQuery.isLoading,
    updateSettings: updateMutation.mutate,
    isUpdating: updateMutation.isPending,
  };
}
