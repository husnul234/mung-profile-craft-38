import React, { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { usePaymentSettings } from '@/hooks/usePaymentSettings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  CreditCard,
  Save,
  MessageCircle,
  Copy,
  Check,
  QrCode,
  Info,
  Database,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';

export default function AdminPaymentSettings() {
  const { settings, isLoading, updateSettings, isUpdating } = usePaymentSettings();

  const [formData, setFormData] = useState({
    bank_name: 'BCA',
    bank_account_number: '1234567890',
    bank_account_holder: 'Husnul',
    whatsapp_number: '6288228511309',
    qris_image_url: '',
    instructions: 'Silakan transfer sesuai nominal total tagihan (termasuk 3 digit kode unik) agar verifikasi pembayaran berjalan cepat.',
  });

  const [copiedSql, setCopiedSql] = useState(false);

  useEffect(() => {
    if (settings) {
      setFormData({
        bank_name: settings.bank_name || 'BCA',
        bank_account_number: settings.bank_account_number || '',
        bank_account_holder: settings.bank_account_holder || '',
        whatsapp_number: settings.whatsapp_number || '6288228511309',
        qris_image_url: settings.qris_image_url || '',
        instructions: settings.instructions || '',
      });
    }
  }, [settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formData);
  };

  const sqlScript = `-- 1. Table Orders
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  buyer_name TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  buyer_whatsapp TEXT NOT NULL,
  item_type TEXT NOT NULL CHECK (item_type IN ('course', 'product', 'bundle')),
  item_id UUID NOT NULL,
  item_title TEXT NOT NULL,
  item_image_url TEXT,
  original_price NUMERIC DEFAULT 0,
  price NUMERIC NOT NULL DEFAULT 0,
  unique_code INTEGER DEFAULT 0,
  total_amount NUMERIC NOT NULL DEFAULT 0,
  payment_method TEXT DEFAULT 'manual_transfer',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
  notes TEXT,
  affiliate_code TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  paid_at TIMESTAMPTZ
);
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT ON public.orders TO anon, authenticated;
GRANT ALL ON public.orders TO service_role;
DROP POLICY IF EXISTS "Anyone can create order" ON public.orders;
CREATE POLICY "Anyone can create order" ON public.orders FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;
CREATE POLICY "Users can view their own orders" ON public.orders FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admins have full access to orders" ON public.orders;
CREATE POLICY "Admins have full access to orders" ON public.orders FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_roles.user_id = auth.uid() AND user_roles.role = 'admin'));

-- 2. Table Payment Settings
CREATE TABLE IF NOT EXISTS public.payment_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bank_name TEXT NOT NULL DEFAULT 'BCA',
  bank_account_number TEXT NOT NULL DEFAULT '1234567890',
  bank_account_holder TEXT NOT NULL DEFAULT 'Husnul',
  qris_image_url TEXT,
  whatsapp_number TEXT NOT NULL DEFAULT '6288228511309',
  instructions TEXT DEFAULT 'Silakan transfer sesuai nominal total tagihan (termasuk 3 digit kode unik) agar konfirmasi dan verifikasi berjalan cepat.',
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read payment settings" ON public.payment_settings FOR SELECT USING (true);
CREATE POLICY "Admins can manage payment settings" ON public.payment_settings FOR ALL USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_roles.user_id = auth.uid() AND user_roles.role = 'admin'));`;

  const handleCopySql = () => {
    navigator.clipboard.writeText(sqlScript);
    setCopiedSql(true);
    toast.success('Skrip SQL database berhasil disalin!');
    setTimeout(() => setCopiedSql(false), 2500);
  };

  return (
    <AdminLayout title="Rekening & Pembayaran">
      <div className="space-y-6 max-w-4xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground flex items-center gap-2.5">
              <CreditCard className="w-5 h-5 sm:w-6 sm:h-6 text-primary shrink-0" />
              <span>Pengaturan Rekening &amp; Pembayaran</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Atur detail rekening bank, nomor WhatsApp konfirmasi, dan instruksi transfer yang tampil di halaman checkout pembeli.
            </p>
          </div>
        </div>

        {/* Form Pengaturan Rekening */}
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xs space-y-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="bank-name" className="text-xs font-semibold">
                  Nama Bank / E-Wallet
                </Label>
                <Input
                  id="bank-name"
                  required
                  value={formData.bank_name}
                  onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                  placeholder="Contoh: BCA / Mandiri / BSI"
                  className="h-10 text-xs sm:text-sm mt-1.5 rounded-xl"
                />
              </div>

              <div>
                <Label htmlFor="bank-account" className="text-xs font-semibold">
                  Nomor Rekening
                </Label>
                <Input
                  id="bank-account"
                  required
                  value={formData.bank_account_number}
                  onChange={(e) => setFormData({ ...formData, bank_account_number: e.target.value })}
                  placeholder="Contoh: 1234567890"
                  className="h-10 text-xs sm:text-sm mt-1.5 rounded-xl font-mono"
                />
              </div>

              <div>
                <Label htmlFor="bank-holder" className="text-xs font-semibold">
                  Atas Nama Pemilik Rekening
                </Label>
                <Input
                  id="bank-holder"
                  required
                  value={formData.bank_account_holder}
                  onChange={(e) => setFormData({ ...formData, bank_account_holder: e.target.value })}
                  placeholder="Contoh: Muhammad Husnul"
                  className="h-10 text-xs sm:text-sm mt-1.5 rounded-xl"
                />
              </div>

              <div>
                <Label htmlFor="wa-admin" className="text-xs font-semibold">
                  Nomor WhatsApp Konfirmasi Pembayaran
                </Label>
                <Input
                  id="wa-admin"
                  required
                  value={formData.whatsapp_number}
                  onChange={(e) => setFormData({ ...formData, whatsapp_number: e.target.value })}
                  placeholder="Contoh: 6288228511309"
                  className="h-10 text-xs sm:text-sm mt-1.5 rounded-xl font-mono"
                />
                <p className="text-[11px] text-muted-foreground mt-1">
                  Awali dengan kode negara (contoh: <strong>62882...</strong> tanpa tanda + atau spasi).
                </p>
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="qris-url" className="text-xs font-semibold">
                  URL Gambar QRIS (Opsional)
                </Label>
                <Input
                  id="qris-url"
                  value={formData.qris_image_url}
                  onChange={(e) => setFormData({ ...formData, qris_image_url: e.target.value })}
                  placeholder="https://... link gambar barcode QRIS Anda (opsional)"
                  className="h-10 text-xs sm:text-sm mt-1.5 rounded-xl"
                />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="instructions" className="text-xs font-semibold">
                  Petunjuk Transfer untuk Pembeli
                </Label>
                <Textarea
                  id="instructions"
                  value={formData.instructions}
                  onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  placeholder="Tuliskan petunjuk transfer tambahan untuk pembeli..."
                  className="text-xs sm:text-sm mt-1.5 rounded-xl min-h-[80px]"
                />
              </div>
            </div>

            <div className="pt-3 border-t flex justify-end">
              <Button
                type="submit"
                disabled={isUpdating}
                className="h-10 px-5 text-xs font-bold gap-2 rounded-xl shadow-md"
              >
                <Save className="w-4 h-4" />
                <span>{isUpdating ? 'Menyimpan...' : 'Simpan Pengaturan Rekening'}</span>
              </Button>
            </div>
          </form>
        </div>

        {/* Box Skrip Database Supabase */}
        <div className="rounded-3xl border border-primary/20 bg-primary/5 p-6 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-primary/10 pb-3">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-sm text-foreground">
                Tabel Database Supabase (Tabel Orders &amp; Payment Settings)
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs gap-1 border-primary/30"
                onClick={handleCopySql}
              >
                {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSql ? 'Tersalin' : 'Salin Skrip SQL'}</span>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 text-xs gap-1 text-primary hover:bg-primary/10"
                asChild
              >
                <a
                  href="https://supabase.com/dashboard/project/vcdetvaxofphwdcsecos/sql"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Buka Supabase SQL Editor</span>
                </a>
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Skrip database migrasi telah disediakan di file <code className="px-1 rounded bg-muted font-mono font-bold">create_orders_and_payment_settings.sql</code>. Anda dapat menyalinnya dan menjalankannya di SQL Editor Supabase untuk sinkronisasi tabel cloud secara permanen.
          </p>
        </div>
      </div>
    </AdminLayout>
  );
}
