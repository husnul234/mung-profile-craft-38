import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PublicLayout } from '@/components/public/PublicLayout';
import { usePublicPackage, formatRupiah } from '@/hooks/usePackages';
import { useCoupons, validateCouponCode } from '@/hooks/useCoupons';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { Package, ShoppingCart, KeyRound, ArrowLeft, TicketPercent, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

const PublicPackage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: pkg, isLoading, error } = usePublicPackage(slug);
  const { data: coupons = [] } = useCoupons();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setIsLoggedIn(!!data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) =>
      setIsLoggedIn(!!session));
    return () => subscription.unsubscribe();
  }, []);

  // Voucher khusus member: kupon aktif bertanda show_to_members yang valid untuk paket ini.
  // Tamu tidak pernah melihat kodenya. Sebelum SQL migrasi jalan, tidak ada kupon bertanda.
  const memberVoucher = useMemo(() => {
    if (!isLoggedIn || !pkg) return null;
    for (const c of coupons) {
      if (!c.show_to_members) continue;
      const result = validateCouponCode(coupons, c.code, pkg.price, 'bundle', pkg.id);
      if (result.valid) return { coupon: c, finalPrice: result.finalPrice, discount: result.discountAmount };
    }
    return null;
  }, [isLoggedIn, pkg, coupons]);

  // Popup ala marketplace: muncul sekali per sesi browser untuk paket ini.
  useEffect(() => {
    if (!memberVoucher || !pkg) return;
    const key = `voucher-popup-${pkg.id}-${memberVoucher.coupon.code}`;
    if (!sessionStorage.getItem(key)) {
      setPopupOpen(true);
      sessionStorage.setItem(key, '1');
    }
  }, [memberVoucher, pkg]);

  const checkoutWithVoucher = memberVoucher && pkg
    ? `/checkout?type=bundle&slug=${pkg.slug}&coupon=${encodeURIComponent(memberVoucher.coupon.code)}`
    : null;

  const handleCopy = async () => {
    if (!memberVoucher) return;
    try {
      await navigator.clipboard.writeText(memberVoucher.coupon.code);
      setCopied(true);
      toast.success(`Kode ${memberVoucher.coupon.code} disalin. Tempel di halaman checkout ya.`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Gagal menyalin, salin manual kodenya ya.');
    }
  };

  const voucherCard = memberVoucher && pkg && (
    <div className="w-full min-w-0 border border-violet-500/40 bg-violet-500/5 rounded-2xl p-4 sm:p-5 space-y-3">
      <div className="flex items-center gap-2">
        <TicketPercent className="w-5 h-5 shrink-0 text-violet-600 dark:text-violet-400" />
        <p className="font-bold leading-snug">Voucher khusus member untukmu</p>
        <Badge className="ml-auto shrink-0 bg-violet-600 hover:bg-violet-600 text-[10px]">Member</Badge>
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {memberVoucher.coupon.name} — hemat {formatRupiah(memberVoucher.discount)}, kamu cukup bayar{' '}
        <strong className="text-foreground">{formatRupiah(memberVoucher.finalPrice)}</strong> dari {formatRupiah(pkg.price)}.
      </p>
      <div className="flex w-full min-w-0 items-center gap-2 border border-dashed border-violet-500/50 rounded-xl pl-4 pr-1.5 py-1.5 bg-background">
        <span className="min-w-0 flex-1 truncate font-mono font-extrabold tracking-widest">{memberVoucher.coupon.code}</span>
        <Button type="button" variant="ghost" size="sm" className="shrink-0" onClick={handleCopy}>
          {copied ? <Check className="w-4 h-4 mr-1 text-emerald-500" /> : <Copy className="w-4 h-4 mr-1" />}
          Salin Kode
        </Button>
      </div>
      <Button asChild size="lg" className="w-full bg-violet-600 hover:bg-violet-700">
        <Link to={checkoutWithVoucher!}>
          <ShoppingCart className="w-5 h-5 mr-2 shrink-0" /> Pakai Voucher Ini
        </Link>
      </Button>
      <p className="text-xs text-muted-foreground">
        Klik Pakai Voucher Ini, kode otomatis terpasang di checkout. Atau salin kodenya dan tempel manual.
      </p>
    </div>
  );

  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2">
          <Link to="/products?kategori=paket"><ArrowLeft className="w-4 h-4 mr-1" /> Semua Paket Tools AI</Link>
        </Button>

        {isLoading && (
          <div className="space-y-4">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-24 w-full" />
          </div>
        )}

        {!isLoading && (error || !pkg) && (
          <div className="border rounded-xl p-8 text-center space-y-3">
            <Package className="w-10 h-10 mx-auto text-muted-foreground" />
            <p className="font-medium">Paket tidak ditemukan</p>
            <p className="text-sm text-muted-foreground">
              Paket ini mungkin belum diterbitkan atau sudah tidak dijual.
            </p>
            <Button asChild variant="outline">
              <Link to="/products">Lihat Produk Lain</Link>
            </Button>
          </div>
        )}

        {pkg && (
          <div className="space-y-6">
            {pkg.image_url ? (
              <img src={pkg.image_url} alt={pkg.title} className="w-full h-64 sm:h-80 object-cover rounded-2xl border" />
            ) : (
              <div className="w-full h-64 bg-muted rounded-2xl border flex items-center justify-center">
                <Package className="w-14 h-14 text-muted-foreground" />
              </div>
            )}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge>Paket Tools AI</Badge>
                {pkg.has_license && (
                  <Badge variant="secondary"><KeyRound className="w-3.5 h-3.5 mr-1" /> Termasuk Lisensi</Badge>
                )}
              </div>
              <h1 className="text-3xl font-bold">{pkg.title}</h1>
              {pkg.description && (
                <p className="text-muted-foreground whitespace-pre-wrap">{pkg.description}</p>
              )}
            </div>
            <div className="border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1">
                {pkg.original_price && pkg.original_price > pkg.price && (
                  <p className="text-sm text-muted-foreground line-through">{formatRupiah(pkg.original_price)}</p>
                )}
                <p className="text-2xl font-bold">{formatRupiah(pkg.price)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Sekali bayar. Setelah pembayaran lunas, isi paket langsung terbuka
                  di menu Paket Saya pada akun member kamu.
                </p>
              </div>
              <Button asChild size="lg">
                <Link to={`/checkout?type=bundle&id=${pkg.id}`}>
                  <ShoppingCart className="w-5 h-5 mr-2" /> Beli Paket Ini
                </Link>
              </Button>
            </div>
            {voucherCard}
          </div>
        )}
      </div>

      <Dialog open={popupOpen} onOpenChange={setPopupOpen}>
        <DialogContent className="w-[calc(100vw-2rem)] max-w-md rounded-2xl overflow-x-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <TicketPercent className="w-5 h-5 text-violet-600 dark:text-violet-400" />
              Ada voucher khusus member!
            </DialogTitle>
            <DialogDescription>
              Karena kamu sudah jadi member, ada harga khusus untuk paket ini.
            </DialogDescription>
          </DialogHeader>
          {voucherCard}
          <Button type="button" variant="ghost" onClick={() => setPopupOpen(false)}>
            Nanti saja, lihat-lihat dulu
          </Button>
        </DialogContent>
      </Dialog>
    </PublicLayout>
  );
};

export default PublicPackage;
