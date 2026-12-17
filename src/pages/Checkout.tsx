import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { usePaymentSettings } from '@/hooks/usePaymentSettings';
import { useCreateOrder } from '@/hooks/useOrders';
import { useCoupons, validateCouponCode } from '@/hooks/useCoupons';
import { Order, Coupon } from '@/types/orders';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ShoppingCart,
  ArrowLeft,
  Lock,
  Loader2,
  CheckCircle2,
  Clock,
  Copy,
  Check,
  ShieldCheck,
  GraduationCap,
  Package,
  MessageCircle,
  ExternalLink,
  Sparkles,
  QrCode,
  Tag,
  AlertCircle,
  Ticket,
  Bot,
} from 'lucide-react';
import { toast } from 'sonner';

interface CheckoutItem {
  id: string;
  title: string;
  type: 'course' | 'product' | 'skill' | 'bundle';
  description?: string | null;
  image_url?: string | null;
  price: number;
  original_price?: number | null;
  slug?: string | null;
  link?: string | null; // For digital products
}

export default function Checkout() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, profile } = useMemberAuth();
  const { settings } = usePaymentSettings();
  const { createOrder, isCreating } = useCreateOrder();

  // URL parameters
  const itemId = searchParams.get('id') || searchParams.get('course_id') || searchParams.get('product_id');
  const itemType = (searchParams.get('type') || (searchParams.get('course_id') ? 'course' : 'product')) as 'course' | 'product' | 'skill' | 'bundle';
  const slugParam = searchParams.get('slug');

  // Affiliate code tracking (from URL or localStorage)
  const [affiliateCode, setAffiliateCode] = useState<string | null>(null);

  useEffect(() => {
    const urlRef = searchParams.get('ref') || searchParams.get('aff');
    if (urlRef) {
      localStorage.setItem('affiliate_referral_code', urlRef);
      setAffiliateCode(urlRef);
    } else {
      const stored = localStorage.getItem('affiliate_referral_code');
      if (stored) setAffiliateCode(stored);
    }
  }, [searchParams]);

  // Loading & Item state
  const [loading, setLoading] = useState(true);
  const [item, setItem] = useState<CheckoutItem | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    whatsapp: '',
    notes: '',
  });

  // Pre-fill user data when available
  useEffect(() => {
    if (user || profile) {
      setFormData(prev => ({
        ...prev,
        name: prev.name || profile?.full_name || (user?.user_metadata?.full_name as string) || '',
        email: prev.email || user?.email || '',
        whatsapp: prev.whatsapp || profile?.whatsapp || '',
      }));
    }
  }, [user, profile]);

  // Completed order state
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  // Coupon / Voucher System (Lynk.id Style)
  const { data: coupons = [] } = useCoupons();
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponDiscount, setCouponDiscount] = useState<number>(0);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponSuccess, setCouponSuccess] = useState<string | null>(null);

  // Auto-apply coupon from URL (?coupon=... or ?voucher=...)
  useEffect(() => {
    const urlCoupon = searchParams.get('coupon') || searchParams.get('voucher');
    if (urlCoupon && coupons.length > 0 && item && !appliedCoupon) {
      const clean = urlCoupon.trim().toUpperCase();
      setCouponCodeInput(clean);
      const result = validateCouponCode(coupons, clean, item.price, item.type, item.id);
      if (result.valid) {
        setAppliedCoupon(result.coupon || null);
        setCouponDiscount(result.discountAmount);
        setCouponSuccess(result.message || null);
        setCouponError(null);
      } else {
        // Kupon dari URL yang tidak berlaku: beri tahu pembeli, jangan diam-diam tanpa diskon.
        setCouponError(result.message || 'Kupon tidak dapat digunakan untuk item ini');
      }
    }
  }, [searchParams, coupons, item, appliedCoupon]);

  const handleApplyCoupon = (codeToApply?: string) => {
    setCouponError(null);
    setCouponSuccess(null);
    const targetCode = (codeToApply || couponCodeInput).trim().toUpperCase();

    if (!targetCode) {
      setCouponError('Masukkan kode voucher/kupon');
      return;
    }
    if (!item) return;

    const result = validateCouponCode(coupons, targetCode, item.price, item.type, item.id);
    if (!result.valid) {
      setCouponError(result.message || 'Kupon tidak valid');
      setAppliedCoupon(null);
      setCouponDiscount(0);
      return;
    }

    setAppliedCoupon(result.coupon || null);
    setCouponDiscount(result.discountAmount);
    setCouponSuccess(result.message || 'Kupon berhasil diterapkan');
    toast.success(result.message);
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponDiscount(0);
    setCouponError(null);
    setCouponSuccess(null);
    setCouponCodeInput('');
    toast.info('Kupon dibatalkan');
  };

  // Fetch Course or Product details
  useEffect(() => {
    async function fetchItemDetails() {
      setLoading(true);

      try {
        // Try Skill (AI Skills berbayar)
        if (itemType === 'skill' && itemId) {
          const { data: skillData } = await (supabase as any)
            .from('ai_skills')
            .select('*')
            .eq('id', itemId)
            .maybeSingle();

          if (skillData) {
            setItem({
              id: skillData.id,
              title: skillData.title,
              type: 'skill',
              description: skillData.use_case || skillData.description,
              image_url: skillData.image_url,
              price: Number(skillData.price || 0),
              original_price: skillData.original_price ? Number(skillData.original_price) : null,
            });
            setLoading(false);
            return;
          }
        }

        // Try Bundle (Paket Produk)
        if (itemType === 'bundle' && (itemId || slugParam)) {
          let pkgQuery = (supabase as any).from('packages').select('*').eq('is_active', true);
          if (itemId) pkgQuery = pkgQuery.eq('id', itemId);
          else pkgQuery = pkgQuery.eq('slug', slugParam);
          const { data: pkgData } = await pkgQuery.maybeSingle();

          if (pkgData) {
            setItem({
              id: pkgData.id,
              title: pkgData.title,
              type: 'bundle',
              description: pkgData.description,
              image_url: pkgData.image_url,
              price: Number(pkgData.price || 0),
              original_price: pkgData.original_price ? Number(pkgData.original_price) : null,
              slug: pkgData.slug,
            });
            setLoading(false);
            return;
          }
        }

        if (itemType === 'course') {
          let query = supabase.from('lms_courses').select('*');
          if (itemId) query = query.eq('id', itemId);
          else if (slugParam) query = query.eq('slug', slugParam);
          else query = query.limit(1);

          const { data: courseData, error } = await query.maybeSingle();

          if (courseData) {
            setItem({
              id: courseData.id,
              title: courseData.title,
              type: 'course',
              description: courseData.description,
              image_url: courseData.image_url,
              price: Number(courseData.price || 0),
              original_price: courseData.original_price ? Number(courseData.original_price) : null,
              slug: courseData.slug,
            });
            setLoading(false);
            return;
          }
        }

        // Try Product
        let prodQuery = supabase.from('products').select('*');
        if (itemId) prodQuery = prodQuery.eq('id', itemId);
        else prodQuery = prodQuery.limit(1);

        const { data: prodData } = await prodQuery.maybeSingle();

        if (prodData) {
          setItem({
            id: prodData.id,
            title: prodData.title,
            type: 'product',
            description: prodData.description,
            image_url: prodData.image_url,
            price: Number(prodData.price || 0),
            original_price: prodData.original_price ? Number(prodData.original_price) : null,
            link: prodData.link,
          });
        } else {
          // Fallback course search if product wasn't found
          const { data: fallbackCourse } = await supabase.from('lms_courses').select('*').limit(1).maybeSingle();
          if (fallbackCourse) {
            setItem({
              id: fallbackCourse.id,
              title: fallbackCourse.title,
              type: 'course',
              description: fallbackCourse.description,
              image_url: fallbackCourse.image_url,
              price: Number(fallbackCourse.price || 0),
              original_price: fallbackCourse.original_price ? Number(fallbackCourse.original_price) : null,
              slug: fallbackCourse.slug,
            });
          }
        }
      } catch (err: any) {
        console.error('Error fetching checkout item:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchItemDetails();
  }, [itemId, itemType, slugParam]);

  // Calculations
  const originalPrice = item?.original_price || (item ? item.price : 0);
  const currentPrice = item ? item.price : 0;
  const promoDiscount = originalPrice > currentPrice ? originalPrice - currentPrice : 0;
  const promoDiscountPercent = originalPrice > currentPrice && originalPrice > 0
    ? Math.round((promoDiscount / originalPrice) * 100)
    : 0;

  // Final Price after Coupon
  const finalPriceAfterCoupon = Math.max(0, currentPrice - couponDiscount);
  const isFree = item ? finalPriceAfterCoupon <= 0 : false;

  // Format IDR Currency
  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(val);
  };

  // Copy to clipboard helper
  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    toast.success(`${fieldName} berhasil disalin!`);
    setTimeout(() => setCopiedField(null), 2500);
  };

  // Handle Form Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!item) {
      toast.error('Item tidak ditemukan');
      return;
    }

    if (!formData.name.trim() || !formData.email.trim() || !formData.whatsapp.trim()) {
      toast.error('Mohon lengkapi Nama, Email, dan No. WhatsApp Anda');
      return;
    }

    // Basic email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      toast.error('Format alamat email tidak valid');
      return;
    }

    // Validasi ulang kupon tepat sebelum order dibuat (harga dari data item terbaca,
    // bukan dari URL), supaya diskon yang tersimpan selalu cocok dengan kuponnya.
    let orderCouponCode: string | undefined = appliedCoupon?.code;
    let orderDiscount = couponDiscount;
    let orderPrice = finalPriceAfterCoupon;
    if (appliedCoupon) {
      const recheck = validateCouponCode(coupons, appliedCoupon.code, item.price, item.type, item.id);
      if (!recheck.valid) {
        setAppliedCoupon(null);
        setCouponDiscount(0);
        setCouponSuccess(null);
        setCouponError(recheck.message || 'Kupon tidak lagi dapat digunakan');
        toast.error(recheck.message || 'Kupon tidak lagi dapat digunakan');
        return;
      }
      orderCouponCode = recheck.coupon?.code;
      orderDiscount = recheck.discountAmount;
      orderPrice = recheck.finalPrice;
    }

    try {
      const order = await createOrder({
        buyer_name: formData.name,
        buyer_email: formData.email,
        buyer_whatsapp: formData.whatsapp,
        item_type: item.type,
        item_id: item.id,
        item_title: item.title,
        item_image_url: item.image_url,
        original_price: originalPrice,
        price: orderPrice,
        coupon_code: orderCouponCode,
        discount_amount: orderDiscount,
        payment_method: 'manual_transfer',
        notes: formData.notes,
        affiliate_code: affiliateCode || undefined,
        user_id: user?.id || null,
      });

      setCompletedOrder(order);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (order.status === 'paid') {
        toast.success('Pendaftaran berhasil! Akses materi telah dibuka.');
      } else {
        toast.success('Pesanan dibuat! Silakan selesaikan pembayaran.');
      }
    } catch (err: any) {
      toast.error(err.message || 'Gagal memproses pesanan');
    }
  };

  // =========================================================================
  // VIEW: LOADING SKELETON
  // =========================================================================
  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground py-12 px-4">
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-10 w-48 rounded-xl" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-64 w-full rounded-2xl" />
              <Skeleton className="h-40 w-full rounded-2xl" />
            </div>
            <Skeleton className="h-80 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW: ITEM NOT FOUND
  // =========================================================================
  if (!item) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-4 p-8 rounded-3xl border border-border bg-card shadow-sm">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
          <h2 className="text-xl font-bold">Item Tidak Ditemukan</h2>
          <p className="text-sm text-muted-foreground">
            Kursus atau produk digital yang Anda cari tidak tersedia atau tautan checkout sudah tidak aktif.
          </p>
          <Button asChild className="w-full">
            <Link to="/kursus">Lihat Semua Kursus</Link>
          </Button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW: INVOICE / SUCCESS SCREEN AFTER CHECKOUT
  // =========================================================================
  if (completedOrder) {
    const isOrderFree = completedOrder.price <= 0 || completedOrder.status === 'paid';
    const cleanWaAdmin = (settings.whatsapp_number || '6288228511309').replace(/[^0-9]/g, '');

    const waConfirmationText = encodeURIComponent(
      `Halo Pak Husnul, saya sudah melakukan transfer pembayaran:\n\n` +
      `*No. Invoice:* #${completedOrder.invoice}\n` +
      `*Produk:* ${completedOrder.item_title}\n` +
      `*Nama Pembeli:* ${completedOrder.buyer_name}\n` +
      (completedOrder.coupon_code ? `*Voucher Diskon:* ${completedOrder.coupon_code} (-${formatRupiah(completedOrder.discount_amount || 0)})\n` : '') +
      `*Total Transfer:* ${formatRupiah(completedOrder.total_amount)}\n\n` +
      `Berikut saya lampirkan bukti transfernya. Mohon bantu verifikasi dan aktivasi aksesnya ya. Terima kasih!`
    );

    const waConfirmUrl = `https://wa.me/${cleanWaAdmin}?text=${waConfirmationText}`;

    return (
      <div className="min-h-screen bg-muted/20 text-foreground py-10 px-4 sm:px-6">
        <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-300">
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm text-center relative overflow-hidden">
            {/* Top decorative gradient */}
            <div className={`absolute top-0 left-0 right-0 h-2.5 ${isOrderFree ? 'bg-emerald-500' : 'bg-gradient-to-r from-amber-500 via-pink-500 to-indigo-500'}`} />

            {/* Icon status */}
            <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-5 ${isOrderFree ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
              {isOrderFree ? (
                <CheckCircle2 className="w-9 h-9" />
              ) : (
                <Clock className="w-9 h-9 animate-pulse" />
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
              <Badge variant="outline" className={`px-3 py-1 font-mono text-xs ${isOrderFree ? 'border-emerald-500/30 text-emerald-600 bg-emerald-500/5' : 'border-amber-500/30 text-amber-600 bg-amber-500/5'}`}>
                Invoice #{completedOrder.invoice}
              </Badge>
              {completedOrder.coupon_code && (
                <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs px-3 py-1 font-medium gap-1">
                  <Ticket className="w-3 h-3" />
                  <span>Voucher: {completedOrder.coupon_code} (-{formatRupiah(completedOrder.discount_amount || 0)})</span>
                </Badge>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
              {isOrderFree ? 'Pendaftaran Berhasil!' : 'Menunggu Pembayaran'}
            </h1>

            <p className="text-sm text-muted-foreground max-w-lg mx-auto mb-6">
              {isOrderFree
                ? `Selamat ${completedOrder.buyer_name}, akses materi "${completedOrder.item_title}" telah terbuka secara penuh untuk Anda.`
                : `Terima kasih ${completedOrder.buyer_name}. Silakan selesaikan transfer pembayaran sesuai nominal persis di bawah ini untuk aktivasi otomatis.`}
            </p>

            {/* BOX INSTRUKSI TRANSFER PEMBAYARAN */}
            {!isOrderFree && (
              <div className="space-y-4 text-left mb-6">
                {/* Total Tagihan Box */}
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-primary/10 via-background to-muted border-2 border-primary/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                  <div>
                    <span className="text-xs text-muted-foreground font-medium block">Total Pembayaran Persis:</span>
                    <span className="text-2xl sm:text-3xl font-black text-primary font-mono tracking-tight">
                      {formatRupiah(completedOrder.total_amount)}
                    </span>
                    <span className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold block mt-0.5">
                      Termasuk kode unik transfer 3 digit ({completedOrder.unique_code})
                    </span>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 gap-1.5 shrink-0 self-start sm:self-center font-bold"
                    onClick={() => handleCopy(completedOrder.total_amount.toString(), 'Nominal Transfer')}
                  >
                    {copiedField === 'Nominal Transfer' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedField === 'Nominal Transfer' ? 'Tersalin' : 'Salin Nominal'}</span>
                  </Button>
                </div>

                {/* Rekening Tujuan Box */}
                <div className="p-4 sm:p-5 rounded-2xl bg-background border border-border space-y-3">
                  <div className="flex items-center justify-between border-b pb-2.5">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      Transfer ke Rekening Bank
                    </span>
                    <Badge variant="secondary" className="font-bold text-xs uppercase">
                      {settings.bank_name || 'BCA'}
                    </Badge>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Nomor Rekening:</p>
                      <p className="text-xl sm:text-2xl font-mono font-bold tracking-wider text-foreground">
                        {settings.bank_account_number || '1234567890'}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        a.n <strong className="text-foreground">{settings.bank_account_holder || 'Husnul'}</strong>
                      </p>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs gap-1.5 shrink-0 self-start sm:self-center font-semibold"
                      onClick={() => handleCopy(settings.bank_account_number || '', 'Nomor Rekening')}
                    >
                      {copiedField === 'Nomor Rekening' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedField === 'Nomor Rekening' ? 'Tersalin' : 'Salin Rekening'}</span>
                    </Button>
                  </div>

                  {settings.qris_image_url && (
                    <div className="pt-3 border-t">
                      <span className="text-xs font-bold text-muted-foreground block mb-2">Atau Scan QRIS:</span>
                      <img src={settings.qris_image_url} alt="QRIS" className="w-48 h-48 rounded-xl object-contain border bg-white p-2 mx-auto" />
                    </div>
                  )}

                  {settings.instructions && (
                    <p className="text-[11px] text-muted-foreground pt-2 border-t leading-relaxed">
                      💡 {settings.instructions}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* ACTION BUTTONS */}
            <div className="space-y-3 pt-2">
              {isOrderFree ? (
                <Button asChild size="lg" className="w-full h-12 text-sm font-bold rounded-xl shadow-md bg-emerald-600 hover:bg-emerald-700 text-white gap-2">
                  <Link to={
                    completedOrder.item_type === 'skill'
                      ? `/ai-skill/${completedOrder.item_id}`
                      : completedOrder.item_type === 'bundle'
                      ? `/member/packages/${completedOrder.item_id}`
                      : completedOrder.item_type === 'course'
                      ? `/member/lms/${item?.slug || completedOrder.item_id}`
                      : '/member/dashboard'
                  }>
                    {completedOrder.item_type === 'skill' ? <Bot className="w-4 h-4" /> : <GraduationCap className="w-4 h-4" />}
                    <span>{completedOrder.item_type === 'skill' ? 'Buka AI Skill Sekarang' : completedOrder.item_type === 'bundle' ? 'Buka Paket Saya' : 'Mulai Akses Materi Sekarang'}</span>
                  </Link>
                </Button>
              ) : (
                <Button
                  asChild
                  size="lg"
                  className="w-full h-12 text-sm font-bold rounded-xl shadow-md bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
                >
                  <a href={waConfirmUrl} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="w-4 h-4" />
                    <span>Konfirmasi Transfer via WhatsApp</span>
                  </a>
                </Button>
              )}

              <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground pt-2">
                <Link to={completedOrder.item_type === 'skill' ? "/ai-skills" : completedOrder.item_type === 'bundle' ? "/products" : "/kelas"} className="hover:text-foreground transition-colors">
                  &larr; {completedOrder.item_type === 'skill' ? 'Lihat AI Skills Lainnya' : completedOrder.item_type === 'bundle' ? 'Lihat Produk Lainnya' : 'Lihat Kursus Lainnya'}
                </Link>
                <span>&bull;</span>
                <Link to="/member/dashboard" className="hover:text-foreground transition-colors">
                  Dashboard Member &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW: CHECKOUT FORM & SUMMARY
  // =========================================================================
  return (
    <div className="min-h-screen bg-muted/20 text-foreground py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Navigation & Header */}
        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigate(-1)}
            className="text-xs text-muted-foreground hover:text-foreground -ml-2"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            <span>Kembali</span>
          </Button>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Checkout Aman &amp; Terenkripsi</span>
          </div>
        </div>

        <div className="flex items-center gap-3 border-b pb-4">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <ShoppingCart className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">Checkout Pembelian</h1>
            <p className="text-xs text-muted-foreground">Lengkapi data pembeli untuk konfirmasi &amp; aktivasi akses materi secara langsung.</p>
          </div>
        </div>

        {/* 2-Column Grid: Form & Order Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-start">
          {/* KOLOM KIRI: FORM DETAIL PEMBELI */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b pb-3">
                <h2 className="font-bold text-base text-foreground flex items-center gap-2">
                  <span>1. Data Pembeli</span>
                </h2>
                {user ? (
                  <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/20">
                    Akun Member Terdeteksi
                  </Badge>
                ) : (
                  <span className="text-[11px] text-muted-foreground">
                    Sudah punya akun? <Link to="/member/login" className="text-primary font-bold hover:underline">Login</Link>
                  </span>
                )}
              </div>

              <form id="checkout-form" onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="buyer-name" className="text-xs font-semibold">
                    Nama Lengkap <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="buyer-name"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Contoh: Muhammad Husnul"
                    className="h-10 text-xs sm:text-sm mt-1.5 rounded-xl"
                  />
                </div>

                <div>
                  <Label htmlFor="buyer-email" className="text-xs font-semibold">
                    Alamat Email Aktif <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="buyer-email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="nama@email.com"
                    className="h-10 text-xs sm:text-sm mt-1.5 rounded-xl"
                  />
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Akses materi kursus dan invoice bukti pembelian akan ditautkan ke alamat email ini.
                  </p>
                </div>

                <div>
                  <Label htmlFor="buyer-wa" className="text-xs font-semibold">
                    Nomor WhatsApp Aktif <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="buyer-wa"
                    type="tel"
                    required
                    value={formData.whatsapp}
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                    placeholder="Contoh: 088228511309"
                    className="h-10 text-xs sm:text-sm mt-1.5 rounded-xl"
                  />
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Digunakan untuk konfirmasi bukti transfer serta info pembaruan materi.
                  </p>
                </div>

                <div>
                  <Label htmlFor="buyer-notes" className="text-xs font-semibold">
                    Catatan Tambahan (Opsional)
                  </Label>
                  <Textarea
                    id="buyer-notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Tuliskan pesan atau catatan tambahan bila ada..."
                    className="text-xs sm:text-sm mt-1.5 rounded-xl min-h-[70px]"
                  />
                </div>
              </form>
            </div>

            {/* Metode Pembayaran Card */}
            <div className="rounded-3xl border border-border bg-card p-6 shadow-xs space-y-4">
              <h2 className="font-bold text-base text-foreground flex items-center gap-2">
                <span>2. Metode Pembayaran</span>
              </h2>

              {isFree ? (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                  <div className="text-xs">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 block">Pendaftaran Gratis (Rp 0)</span>
                    <span className="text-muted-foreground">Tidak memerlukan pembayaran. Akses materi akan langsung aktif seketika.</span>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl border-2 border-primary/40 bg-primary/5 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <QrCode className="w-4 h-4" />
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-foreground">Transfer Bank Manual / QRIS</span>
                      <Badge variant="secondary" className="text-[10px] uppercase font-bold py-0">
                        {settings.bank_name || 'BCA'}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground leading-relaxed">
                      Transfer mudah ke rekening admin. Setelah submit, Anda akan mendapatkan nomor invoice resmi serta tombol konfirmasi otomatis via WhatsApp.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* KOLOM KANAN: RINGKASAN PESANAN (STICKY) */}
          <div className="space-y-4 lg:sticky lg:top-8">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-xs space-y-5">
              <h2 className="font-bold text-base text-foreground border-b pb-3">
                Ringkasan Pesanan
              </h2>

              {/* Item Card */}
              <div className="flex items-start gap-3.5">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-muted border shrink-0 relative flex items-center justify-center">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                  ) : item.type === 'course' ? (
                    <GraduationCap className="w-7 h-7 text-muted-foreground/40" />
                  ) : (
                    <Package className="w-7 h-7 text-muted-foreground/40" />
                  )}
                </div>

                <div className="space-y-1 min-w-0 flex-1">
                  <Badge variant="secondary" className="text-[10px] font-semibold py-0">
                    {item.type === 'course' ? 'Kursus Online LMS' : item.type === 'bundle' ? 'Paket Digital' : item.type === 'skill' ? 'AI Skill' : 'Produk Digital'}
                  </Badge>
                  <h3 className="font-bold text-xs sm:text-sm text-foreground line-clamp-2 leading-snug">
                    {item.title}
                  </h3>
                </div>
              </div>

              {/* Affiliate Referral Indicator */}
              {affiliateCode && (
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-2 text-xs text-amber-700 dark:text-amber-300">
                  <Tag className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Referral: <code className="font-mono font-bold">{affiliateCode}</code></span>
                </div>
              )}

              {/* KODE VOUCHER / KUPON DISKON (LYNK.ID STYLE) */}
              <div className="p-3.5 rounded-2xl bg-muted/40 border border-border space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-foreground">
                  <span className="flex items-center gap-1.5">
                    <Ticket className="w-3.5 h-3.5 text-primary" />
                    <span>Kode Kupon / Voucher</span>
                  </span>
                  {appliedCoupon && (
                    <Badge className="bg-emerald-500 text-white text-[10px] py-0">
                      Aktif
                    </Badge>
                  )}
                </div>

                {!appliedCoupon ? (
                  <div className="space-y-1.5">
                    <div className="flex gap-1.5">
                      <Input
                        value={couponCodeInput}
                        onChange={e => {
                          setCouponCodeInput(e.target.value.toUpperCase().replace(/\s+/g, ''));
                          setCouponError(null);
                        }}
                        placeholder="Ketik kode kupon..."
                        className="h-9 text-xs font-mono font-bold uppercase rounded-xl bg-background"
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleApplyCoupon();
                          }
                        }}
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleApplyCoupon()}
                        className="h-9 px-3.5 text-xs font-bold rounded-xl shrink-0"
                      >
                        Terapkan
                      </Button>
                    </div>

                    {couponError && (
                      <p className="text-[11px] text-destructive font-medium flex items-center gap-1 pt-0.5">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{couponError}</span>
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300">
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span className="font-mono">{appliedCoupon.code}</span>
                      </div>
                      <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                        Hemat {formatRupiah(couponDiscount)} ({appliedCoupon.name})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="text-xs text-muted-foreground hover:text-destructive font-bold px-2 py-1 rounded transition-colors"
                      title="Batalkan Kupon"
                    >
                      Hapus
                    </button>
                  </div>
                )}
              </div>

              {/* Rincian Harga & Diskon */}
              <div className="space-y-2.5 pt-3 border-t text-xs">
                {originalPrice > currentPrice && (
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Harga Normal</span>
                    <span className="line-through">{formatRupiah(originalPrice)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between font-medium">
                  <span>Harga Promo</span>
                  <span className="text-foreground font-bold">{formatRupiah(currentPrice)}</span>
                </div>

                {promoDiscount > 0 && (
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Potongan Promo ({promoDiscountPercent}%)</span>
                    <span>-{formatRupiah(promoDiscount)}</span>
                  </div>
                )}

                {appliedCoupon && couponDiscount > 0 && (
                  <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/5 px-2 py-1 rounded-lg border border-emerald-500/15">
                    <span className="flex items-center gap-1">
                      <Ticket className="w-3 h-3" /> Kupon ({appliedCoupon.code})
                    </span>
                    <span>-{formatRupiah(couponDiscount)}</span>
                  </div>
                )}

                <div className="pt-3 border-t flex items-baseline justify-between">
                  <div>
                    <span className="font-bold text-sm text-foreground block">Total Tagihan</span>
                    {!isFree && (
                      <span className="text-[10px] text-muted-foreground">Termasuk kode verifikasi transfer</span>
                    )}
                  </div>
                  <span className="text-xl sm:text-2xl font-black text-primary font-mono tracking-tight">
                    {isFree ? 'Rp 0 (GRATIS)' : formatRupiah(finalPriceAfterCoupon)}
                  </span>
                </div>
              </div>

              {/* Submit CTA Button */}
              <Button
                type="submit"
                form="checkout-form"
                disabled={isCreating}
                size="lg"
                className="w-full h-12 text-sm font-bold rounded-xl shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Memproses Pesanan...</span>
                  </>
                ) : isFree ? (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Daftar Sekarang (Gratis)</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Lanjutkan Pembayaran &rarr;</span>
                  </>
                )}
              </Button>

              <div className="text-center space-y-1 text-[11px] text-muted-foreground pt-1">
                <p className="flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Garansi akses materi langsung setelah verifikasi</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
