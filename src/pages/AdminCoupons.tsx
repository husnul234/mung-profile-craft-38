import React, { useState, useMemo } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import {
  useCoupons,
  useCreateCoupon,
  useUpdateCoupon,
  useDeleteCoupon,
} from '@/hooks/useCoupons';
import { useLmsCourses } from '@/hooks/useLms';
import { useProducts } from '@/hooks/useProducts';
import { useAdminPackages } from '@/hooks/usePackages';
import { Coupon, DiscountType, CouponApplicableTo } from '@/types/orders';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Ticket,
  Plus,
  Search,
  Copy,
  Check,
  Percent,
  Banknote,
  Calendar,
  Layers,
  Edit2,
  Trash2,
  Sparkles,
  Users,
  Database,
  ExternalLink,
  Info,
  GraduationCap,
  Package,
  Boxes,
  Calculator,
} from 'lucide-react';
import { toast } from 'sonner';

type CouponScope = 'all' | 'all_courses' | 'all_products' | 'all_packages' | 'specific_course' | 'specific_product' | 'specific_package';

export default function AdminCoupons() {
  const { data: coupons = [], isLoading } = useCoupons();
  const { data: courses = [] } = useLmsCourses();
  const { data: products = [] } = useProducts();
  const { packagesQuery } = useAdminPackages();
  const packages = packagesQuery.data || [];

  const createCoupon = useCreateCoupon();
  const updateCoupon = useUpdateCoupon();
  const deleteCoupon = useDeleteCoupon();

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  // Copy code feedback state
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  // Modal Create / Edit state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);

  // Delete Confirm Dialog state
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    discount_type: 'percentage' as DiscountType,
    discount_value: 10,
    has_max_discount: false,
    max_discount_amount: 50000,
    min_purchase_amount: 0,
    has_quota: false,
    max_uses: 100,
    start_date: '',
    end_date: '',
    scope_type: 'all' as CouponScope,
    specific_item_id: '',
    specific_item_name: '',
    is_active: true,
    show_to_members: false,
  });

  const handleOpenCreate = () => {
    setEditingCoupon(null);
    setFormData({
      name: '',
      code: '',
      discount_type: 'percentage',
      discount_value: 20,
      has_max_discount: false,
      max_discount_amount: 50000,
      min_purchase_amount: 0,
      has_quota: false,
      max_uses: 100,
      start_date: '',
      end_date: '',
      scope_type: 'all',
      specific_item_id: '',
      specific_item_name: '',
      is_active: true,
      show_to_members: false,
    });
    setDialogOpen(true);
  };

  const handleOpenEdit = (c: Coupon) => {
    setEditingCoupon(c);
    let initialScope: CouponScope = 'all';
    if (c.applicable_to === 'course') {
      initialScope = c.specific_item_id ? 'specific_course' : 'all_courses';
    } else if (c.applicable_to === 'product') {
      initialScope = c.specific_item_id ? 'specific_product' : 'all_products';
    } else if (c.applicable_to === 'bundle') {
      initialScope = c.specific_item_id ? 'specific_package' : 'all_packages';
    }

    setFormData({
      name: c.name,
      code: c.code,
      discount_type: c.discount_type,
      discount_value: c.discount_value,
      has_max_discount: !!c.max_discount_amount,
      max_discount_amount: c.max_discount_amount || 50000,
      min_purchase_amount: c.min_purchase_amount || 0,
      has_quota: typeof c.max_uses === 'number' && c.max_uses > 0,
      max_uses: c.max_uses || 100,
      start_date: c.start_date ? c.start_date.split('T')[0] : '',
      end_date: c.end_date ? c.end_date.split('T')[0] : '',
      scope_type: initialScope,
      specific_item_id: c.specific_item_id || '',
      specific_item_name: c.specific_item_name || '',
      is_active: c.is_active,
      show_to_members: c.show_to_members === true,
    });
    setDialogOpen(true);
  };

  const handleGenerateRandomCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'HEMAT';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData(prev => ({ ...prev, code }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Masukkan nama kupon');
      return;
    }
    if (!formData.code.trim()) {
      toast.error('Masukkan kode kupon');
      return;
    }

    // Validate specific item selection
    if (formData.scope_type === 'specific_course' && !formData.specific_item_id) {
      toast.error('Pilih kursus online target untuk kupon ini');
      return;
    }
    if (formData.scope_type === 'specific_product' && !formData.specific_item_id) {
      toast.error('Pilih produk digital target untuk kupon ini');
      return;
    }
    if (formData.scope_type === 'specific_package' && !formData.specific_item_id) {
      toast.error('Pilih paket produk target untuk kupon ini');
      return;
    }

    let applicable_to: CouponApplicableTo = 'all';
    let specific_item_id: string | null = null;
    let specific_item_name: string | null = null;

    if (formData.scope_type === 'all_courses') {
      applicable_to = 'course';
    } else if (formData.scope_type === 'all_products') {
      applicable_to = 'product';
    } else if (formData.scope_type === 'specific_course') {
      applicable_to = 'course';
      specific_item_id = formData.specific_item_id || null;
      const foundCourse = courses.find(c => c.id === specific_item_id);
      specific_item_name = foundCourse ? foundCourse.title : (formData.specific_item_name || null);
    } else if (formData.scope_type === 'specific_product') {
      applicable_to = 'product';
      specific_item_id = formData.specific_item_id || null;
      const foundProduct = products.find(p => p.id === specific_item_id);
      specific_item_name = foundProduct ? foundProduct.title : (formData.specific_item_name || null);
    } else if (formData.scope_type === 'all_packages') {
      applicable_to = 'bundle';
    } else if (formData.scope_type === 'specific_package') {
      applicable_to = 'bundle';
      specific_item_id = formData.specific_item_id || null;
      const foundPackage = packages.find(p => p.id === specific_item_id);
      specific_item_name = foundPackage ? foundPackage.title : (formData.specific_item_name || null);
    }

    const payload = {
      name: formData.name.trim(),
      code: formData.code.trim().toUpperCase(),
      discount_type: formData.discount_type,
      discount_value: Number(formData.discount_value) || 0,
      max_discount_amount:
        formData.discount_type === 'percentage' && formData.has_max_discount
          ? Number(formData.max_discount_amount)
          : null,
      min_purchase_amount: Number(formData.min_purchase_amount) || 0,
      max_uses: formData.has_quota ? Number(formData.max_uses) : null,
      start_date: formData.start_date ? new Date(formData.start_date).toISOString() : null,
      end_date: formData.end_date ? new Date(formData.end_date).toISOString() : null,
      applicable_to,
      specific_item_id,
      specific_item_name,
      is_active: formData.is_active,
      show_to_members: formData.show_to_members,
    };

    if (editingCoupon) {
      await updateCoupon.mutateAsync({ id: editingCoupon.id, ...payload });
    } else {
      await createCoupon.mutateAsync(payload);
    }

    setDialogOpen(false);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success(`Kode "${code}" disalin!`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleToggleActive = async (c: Coupon) => {
    await updateCoupon.mutateAsync({ id: c.id, is_active: !c.is_active });
  };

  const targetTitleOf = (c: Coupon) =>
    c.specific_item_name ||
    (c.applicable_to === 'course'
      ? courses.find(x => x.id === c.specific_item_id)?.title
      : c.applicable_to === 'bundle'
        ? packages.find(x => x.id === c.specific_item_id)?.title
        : products.find(x => x.id === c.specific_item_id)?.title) ||
    'Item Spesifik';

  // Filtered coupons
  const filteredCoupons = useMemo(() => {
    return coupons.filter(c => {
      const matchSearch =
        c.code.toLowerCase().includes(search.toLowerCase()) ||
        c.name.toLowerCase().includes(search.toLowerCase());

      const matchStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'active'
          ? c.is_active
          : !c.is_active;

      return matchSearch && matchStatus;
    });
  }, [coupons, search, statusFilter]);

  // Stats
  const activeCount = coupons.filter(c => c.is_active).length;
  const totalUsed = coupons.reduce((acc, c) => acc + (c.used_count || 0), 0);

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(val);
  };

  // Selected item and price calculation for live simulation preview
  const selectedTargetItem = useMemo(() => {
    if (formData.scope_type === 'specific_course' && formData.specific_item_id) {
      const c = courses.find(item => item.id === formData.specific_item_id);
      return {
        type: 'course' as const,
        title: c ? c.title : formData.specific_item_name || 'Kursus Terpilih',
        price: c?.price ? Number(c.price) : 0,
      };
    }
    if (formData.scope_type === 'specific_product' && formData.specific_item_id) {
      const p = products.find(item => item.id === formData.specific_item_id);
      return {
        type: 'product' as const,
        title: p ? p.title : formData.specific_item_name || 'Produk Terpilih',
        price: p?.price ? Number(p.price) : 0,
      };
    }
    if (formData.scope_type === 'specific_package' && formData.specific_item_id) {
      const p = packages.find(item => item.id === formData.specific_item_id);
      return {
        type: 'bundle' as const,
        title: p ? p.title : formData.specific_item_name || 'Paket Terpilih',
        price: p?.price ? Number(p.price) : 0,
      };
    }
    return null;
  }, [formData.scope_type, formData.specific_item_id, formData.specific_item_name, courses, products, packages]);

  // Live Simulation calculation
  const simulation = useMemo(() => {
    const isPercentage = formData.discount_type === 'percentage';
    const discVal = Number(formData.discount_value) || 0;
    const maxCap = formData.has_max_discount ? Number(formData.max_discount_amount) || null : null;

    if (selectedTargetItem) {
      const basePrice = selectedTargetItem.price;
      let cut = 0;
      if (isPercentage) {
        cut = Math.round((basePrice * discVal) / 100);
        if (maxCap && cut > maxCap) cut = maxCap;
      } else {
        cut = discVal;
      }
      cut = Math.min(cut, basePrice);
      const finalPrice = Math.max(0, basePrice - cut);
      const effectivePercent = basePrice > 0 ? Math.round((cut / basePrice) * 100) : 0;

      return {
        hasTarget: true,
        title: selectedTargetItem.title,
        basePrice,
        cut,
        finalPrice,
        effectivePercent,
      };
    }

    // Benchmark simulation (Contoh belanja Rp 100.000)
    const benchmarkPrice = 100000;
    let cut = 0;
    if (isPercentage) {
      cut = Math.round((benchmarkPrice * discVal) / 100);
      if (maxCap && cut > maxCap) cut = maxCap;
    } else {
      cut = discVal;
    }
    cut = Math.min(cut, benchmarkPrice);
    const finalPrice = Math.max(0, benchmarkPrice - cut);

    return {
      hasTarget: false,
      title: 'Contoh Item Umum',
      basePrice: benchmarkPrice,
      cut,
      finalPrice,
      effectivePercent: isPercentage ? discVal : Math.round((cut / benchmarkPrice) * 100),
    };
  }, [selectedTargetItem, formData.discount_type, formData.discount_value, formData.has_max_discount, formData.max_discount_amount]);

  const sqlCoupons = `-- 1. Table Coupons
CREATE TABLE IF NOT EXISTS public.coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  discount_type TEXT NOT NULL DEFAULT 'percentage' CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value NUMERIC NOT NULL CHECK (discount_value >= 0),
  max_discount_amount NUMERIC,
  min_purchase_amount NUMERIC DEFAULT 0,
  max_uses INTEGER,
  used_count INTEGER NOT NULL DEFAULT 0,
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  applicable_to TEXT NOT NULL DEFAULT 'all' CHECK (applicable_to IN ('all', 'course', 'product', 'bundle', 'skill')),
  specific_item_id UUID,
  specific_item_name TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index
CREATE INDEX IF NOT EXISTS idx_coupons_code ON public.coupons(code);

-- Enable RLS
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;

-- Grants
GRANT SELECT ON public.coupons TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.coupons TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.coupons TO service_role;

DROP POLICY IF EXISTS "Public can view active coupons" ON public.coupons;
DROP POLICY IF EXISTS "Admins can manage coupons" ON public.coupons;

CREATE POLICY "Public can view active coupons" ON public.coupons FOR SELECT USING (true);
CREATE POLICY "Admins can manage coupons" ON public.coupons FOR ALL TO authenticated
  USING (
    public.is_admin(auth.uid()) OR
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_roles.user_id = auth.uid() AND user_roles.role = 'admin'
    )
  )
  WITH CHECK (
    public.is_admin(auth.uid()) OR
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_roles.user_id = auth.uid() AND user_roles.role = 'admin'
    )
  );

-- Tambahkan kolom kupon ke tabel orders jika belum ada
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS coupon_code TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS discount_amount NUMERIC DEFAULT 0;

-- Tambahkan kolom kupon spesifik item jika tabel kupon sudah ada sebelumnya
ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS specific_item_id UUID;
ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS specific_item_name TEXT;

-- Izinkan target Paket Produk ('bundle') pada tabel yang sudah ada
ALTER TABLE public.coupons DROP CONSTRAINT IF EXISTS coupons_applicable_to_check;
ALTER TABLE public.coupons ADD CONSTRAINT coupons_applicable_to_check
  CHECK (applicable_to IN ('all', 'course', 'product', 'bundle', 'skill'));

-- Sample kupon default
INSERT INTO public.coupons (code, name, discount_type, discount_value, min_purchase_amount, is_active)
VALUES ('HEMAT20', 'Diskon Spesial 20%', 'percentage', 20, 0, true)
ON CONFLICT (code) DO NOTHING;`;

  return (
    <AdminLayout title="Kupon & Voucher Diskon">
      <div className="space-y-6">
        {/* TOP STATS CARDS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="p-3.5 sm:p-4 rounded-2xl border border-border bg-card shadow-xs">
            <div className="flex items-center justify-between text-muted-foreground mb-1.5 sm:mb-2">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider truncate">Total Kupon</span>
              <Ticket className="w-4 h-4 text-primary shrink-0" />
            </div>
            <div className="text-xl sm:text-3xl font-extrabold text-foreground">{coupons.length}</div>
            <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-1">Voucher terdaftar</p>
          </div>

          <div className="p-3.5 sm:p-4 rounded-2xl border border-border bg-card shadow-xs">
            <div className="flex items-center justify-between text-muted-foreground mb-1.5 sm:mb-2">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider truncate">Kupon Aktif</span>
              <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[9px] sm:text-[10px] shrink-0">
                Ready
              </Badge>
            </div>
            <div className="text-xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">{activeCount}</div>
            <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-1">Siap digunakan</p>
          </div>

          <div className="col-span-2 sm:col-span-1 p-3.5 sm:p-4 rounded-2xl border border-border bg-card shadow-xs">
            <div className="flex items-center justify-between text-muted-foreground mb-1.5 sm:mb-2">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider truncate">Total Digunakan</span>
              <Users className="w-4 h-4 text-primary shrink-0" />
            </div>
            <div className="text-xl sm:text-3xl font-extrabold text-primary">{totalUsed}x</div>
            <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-1">Kupon berhasil ditukarkan</p>
          </div>
        </div>

        {/* CONTROLS & ACTION BAR */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-1 min-w-0">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Cari kode atau nama kupon..."
                className="pl-9 h-9 text-xs rounded-xl w-full"
              />
            </div>

            <div className="grid grid-cols-3 sm:flex items-center border rounded-xl p-0.5 bg-muted/40 text-xs shrink-0">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg font-medium transition-all truncate ${
                  statusFilter === 'all'
                    ? 'bg-background text-foreground shadow-xs font-bold'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Semua ({coupons.length})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('active')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg font-medium transition-all truncate ${
                  statusFilter === 'active'
                    ? 'bg-background text-emerald-600 shadow-xs font-bold'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Aktif ({activeCount})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('inactive')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg font-medium transition-all truncate ${
                  statusFilter === 'inactive'
                    ? 'bg-background text-amber-600 shadow-xs font-bold'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Nonaktif ({coupons.length - activeCount})
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 text-xs rounded-xl flex-1 sm:flex-initial"
              onClick={() => {
                navigator.clipboard.writeText(sqlCoupons);
                setCopiedSql(true);
                toast.success('Skrip SQL Kupon disalin!');
                setTimeout(() => setCopiedSql(false), 2000);
              }}
            >
              {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Database className="w-3.5 h-3.5" />}
              <span className="truncate">{copiedSql ? 'Tersalin' : 'Salin SQL'}</span>
            </Button>

            <Button
              onClick={handleOpenCreate}
              size="sm"
              className="h-9 gap-1.5 text-xs font-bold rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs flex-1 sm:flex-initial"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="truncate">Buat Kupon Baru</span>
            </Button>
          </div>
        </div>

        {/* COUPONS TABLE / LIST */}
        <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
          {isLoading ? (
            <div className="p-12 text-center text-muted-foreground text-sm">Memuat daftar kupon...</div>
          ) : filteredCoupons.length === 0 ? (
            <div className="p-8 sm:p-12 text-center space-y-3">
              <Ticket className="w-12 h-12 text-muted-foreground/30 mx-auto" />
              <p className="text-sm font-semibold text-foreground">Belum ada kupon diskon</p>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Buat kupon pertama Anda agar pembeli bisa memasukkan kode voucher saat checkout dan mendapatkan potongan harga.
              </p>
              <Button onClick={handleOpenCreate} size="sm" className="rounded-xl mt-2 gap-1.5 font-bold">
                <Plus className="w-4 h-4" /> Buat Kupon Sekarang
              </Button>
            </div>
          ) : (
            <>
              {/* Mobile Card View (< md) */}
              <div className="md:hidden divide-y divide-border">
                {filteredCoupons.map(c => {
                  const isPercentage = c.discount_type === 'percentage';
                  const hasLimit = typeof c.max_uses === 'number' && c.max_uses > 0;
                  const isQuotaFull = hasLimit && c.used_count >= c.max_uses!;
                  const specificTitle = targetTitleOf(c);

                  return (
                    <div key={c.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono font-extrabold text-sm tracking-wide px-2 py-0.5 rounded-lg bg-primary/10 text-primary border border-primary/20">
                              {c.code}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyCode(c.code)}
                              className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted"
                              title="Salin kode"
                            >
                              {copiedCode === c.code ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                          <p className="text-xs font-semibold text-foreground">{c.name}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <Switch
                            checked={c.is_active}
                            onCheckedChange={() => handleToggleActive(c)}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-muted/40 border border-border/60 text-xs">
                        <div>
                          <span className="text-[10px] text-muted-foreground block">Nilai Diskon</span>
                          <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                            {isPercentage ? `${c.discount_value}%` : formatRupiah(c.discount_value)}
                          </span>
                          {isPercentage && c.max_discount_amount ? (
                            <span className="text-[10px] text-muted-foreground block">
                              Maks. {formatRupiah(c.max_discount_amount)}
                            </span>
                          ) : null}
                        </div>
                        <div>
                          <span className="text-[10px] text-muted-foreground block">Kuota / Terpakai</span>
                          <span className="font-mono font-bold text-foreground">
                            {c.used_count || 0} / {hasLimit ? c.max_uses : '∞'}
                          </span>
                          {isQuotaFull && (
                            <Badge variant="destructive" className="text-[9px] py-0 px-1 ml-1">
                              Habis
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="min-w-0 flex-1">
                          {c.specific_item_id ? (
                            <div className="space-y-0.5">
                              <Badge className={`text-[9px] gap-1 ${c.applicable_to === 'course' ? 'bg-primary/10 text-primary border-primary/20' : c.applicable_to === 'bundle' ? 'bg-violet-500/10 text-violet-600 border-violet-500/20' : 'bg-blue-500/10 text-blue-600 border-blue-500/20'}`}>
                                {c.applicable_to === 'course' ? <GraduationCap className="w-2.5 h-2.5" /> : c.applicable_to === 'bundle' ? <Boxes className="w-2.5 h-2.5" /> : <Package className="w-2.5 h-2.5" />}
                                {c.applicable_to === 'course' ? 'Khusus Kursus' : c.applicable_to === 'bundle' ? 'Khusus Paket' : 'Khusus Produk'}
                              </Badge>
                              <p className="text-[11px] text-foreground truncate font-medium">{specificTitle}</p>
                            </div>
                          ) : (
                            <Badge variant="secondary" className="text-[10px]">
                              {c.applicable_to === 'course' ? 'Semua Kursus' : c.applicable_to === 'product' ? 'Semua Produk' : c.applicable_to === 'bundle' ? 'Semua Paket Produk' : 'Semua Item (Global)'}
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-8 px-2.5 text-xs gap-1"
                            onClick={() => handleOpenEdit(c)}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:bg-destructive/10"
                            onClick={() => setDeletingId(c.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table View (md+) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-xs text-left">
                <thead className="bg-muted/50 border-b text-muted-foreground uppercase text-[10px] font-bold tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Kode Kupon</th>
                    <th className="px-4 py-3">Nama & Jenis</th>
                    <th className="px-4 py-3">Nilai Diskon</th>
                    <th className="px-4 py-3">Min. Belanja</th>
                    <th className="px-4 py-3">Kuota / Terpakai</th>
                    <th className="px-4 py-3">Berlaku Untuk</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredCoupons.map(c => {
                    const isPercentage = c.discount_type === 'percentage';
                    const hasLimit = typeof c.max_uses === 'number' && c.max_uses > 0;
                    const isQuotaFull = hasLimit && c.used_count >= c.max_uses!;

                    return (
                      <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                        {/* Kode Kupon */}
                        <td className="px-4 py-3 font-medium">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-sm bg-primary/10 text-primary px-2 py-0.5 rounded-md border border-primary/20">
                              {c.code}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyCode(c.code)}
                              className="text-muted-foreground hover:text-foreground p-1 rounded"
                              title="Salin Kode Kupon"
                            >
                              {copiedCode === c.code ? (
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </td>

                        {/* Nama */}
                        <td className="px-4 py-3">
                          <div className="font-bold text-foreground text-sm">{c.name}{c.show_to_members && <Badge className="ml-2 text-[9px] bg-violet-600 hover:bg-violet-600">Voucher Member</Badge>}</div>
                          <span className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                            {isPercentage ? <Percent className="w-3 h-3 text-primary" /> : <Banknote className="w-3 h-3 text-emerald-500" />}
                            {isPercentage ? 'Persentase Diskon' : 'Potongan Nominal Tetap'}
                          </span>
                        </td>

                        {/* Nilai Diskon */}
                        <td className="px-4 py-3">
                          <span className="font-extrabold text-foreground text-sm">
                            {isPercentage ? `${c.discount_value}%` : formatRupiah(c.discount_value)}
                          </span>
                          {isPercentage && c.max_discount_amount && (
                            <span className="block text-[10px] text-muted-foreground">
                              Maks. {formatRupiah(c.max_discount_amount)}
                            </span>
                          )}
                          {(() => {
                            if (!c.specific_item_id) return null;
                            const target =
                              c.applicable_to === 'course'
                                ? courses.find(x => x.id === c.specific_item_id)
                                : c.applicable_to === 'bundle'
                                  ? packages.find(x => x.id === c.specific_item_id)
                                  : products.find(x => x.id === c.specific_item_id);
                            if (!target || typeof target.price !== 'number') return null;
                            const base = target.price;
                            let cut = isPercentage ? Math.round((base * c.discount_value) / 100) : c.discount_value;
                            if (isPercentage && c.max_discount_amount && cut > c.max_discount_amount) {
                              cut = c.max_discount_amount;
                            }
                            cut = Math.min(cut, base);
                            const finalP = Math.max(0, base - cut);
                            return (
                              <div className="mt-1">
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold border border-emerald-500/20" title={`Harga asli: ${formatRupiah(base)}`}>
                                  Bayar: {finalP <= 0 ? 'Gratis' : formatRupiah(finalP)}
                                </span>
                              </div>
                            );
                          })()}
                        </td>

                        {/* Min. Belanja */}
                        <td className="px-4 py-3 text-muted-foreground">
                          {c.min_purchase_amount && c.min_purchase_amount > 0 ? (
                            formatRupiah(c.min_purchase_amount)
                          ) : (
                            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">Tanpa Min.</span>
                          )}
                        </td>

                        {/* Kuota / Terpakai */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-foreground">{c.used_count || 0}</span>
                            <span className="text-muted-foreground">/</span>
                            <span className="text-muted-foreground">{hasLimit ? `${c.max_uses}` : 'Tak Terbatas'}</span>
                          </div>
                          {isQuotaFull && (
                            <Badge variant="destructive" className="text-[9px] py-0 px-1 mt-0.5">
                              Kuota Habis
                            </Badge>
                          )}
                        </td>

                        {/* Berlaku Untuk */}
                        <td className="px-4 py-3">
                          {c.specific_item_id ? (
                            <div className="space-y-1 max-w-[200px]">
                              {c.applicable_to === 'course' ? (
                                <Badge className="bg-primary/10 text-primary border border-primary/20 text-[10px] gap-1 font-bold">
                                  <GraduationCap className="w-3 h-3" /> Khusus 1 Kursus
                                </Badge>
                              ) : c.applicable_to === 'bundle' ? (
                                <Badge className="bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20 text-[10px] gap-1 font-bold">
                                  <Boxes className="w-3 h-3" /> Khusus 1 Paket Produk
                                </Badge>
                              ) : (
                                <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 text-[10px] gap-1 font-bold">
                                  <Package className="w-3 h-3" /> Khusus 1 Produk
                                </Badge>
                              )}
                              <div
                                className="text-[11px] font-medium text-foreground truncate"
                                title={targetTitleOf(c)}
                              >
                                {targetTitleOf(c)}
                              </div>
                            </div>
                          ) : c.applicable_to === 'course' ? (
                            <Badge variant="outline" className="text-[10px] gap-1 font-semibold border-primary/30 text-primary">
                              <GraduationCap className="w-3 h-3" /> Semua Kursus (LMS)
                            </Badge>
                          ) : c.applicable_to === 'product' ? (
                            <Badge variant="outline" className="text-[10px] gap-1 font-semibold border-blue-500/30 text-blue-600 dark:text-blue-400">
                              <Package className="w-3 h-3" /> Semua Produk Digital
                            </Badge>
                          ) : c.applicable_to === 'bundle' ? (
                            <Badge variant="outline" className="text-[10px] gap-1 font-semibold border-violet-500/30 text-violet-600 dark:text-violet-400">
                              <Boxes className="w-3 h-3" /> Semua Paket Produk
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="text-[10px] font-semibold">
                              Semua Item (Global)
                            </Badge>
                          )}
                        </td>

                        {/* Switch Status */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={c.is_active}
                              onCheckedChange={() => handleToggleActive(c)}
                            />
                            <span className={`text-[11px] font-semibold ${c.is_active ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground'}`}>
                              {c.is_active ? 'Aktif' : 'Nonaktif'}
                            </span>
                          </div>
                        </td>

                        {/* Aksi */}
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              onClick={() => handleOpenEdit(c)}
                              title="Edit Kupon"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:bg-destructive/10"
                              onClick={() => setDeletingId(c.id)}
                              title="Hapus Kupon"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            </>
          )}
        </div>

        {/* INFO BANNER */}
        <div className="p-3.5 sm:p-4 rounded-2xl border border-primary/20 bg-primary/5 flex items-start gap-3 text-xs text-muted-foreground">
          <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <div className="space-y-1 min-w-0">
            <span className="font-bold text-foreground block">Fitur Auto-Apply Kupon via Link Promosi:</span>
            <p className="leading-relaxed">
              Anda dapat membagikan link checkout langsung dengan kupon otomatis terpasang tanpa pembeli perlu mengetik manual. Cukup tambahkan parameter <code>?coupon=KODEMU</code> pada URL kelas, produk, atau paket produk.
              Contoh paket: <code className="bg-background px-1.5 py-0.5 rounded font-mono text-primary break-all inline-block mt-1">pakhusnul.id/checkout?type=bundle&amp;slug=gaspro-web-app-builder&amp;coupon=HEMAT20</code>
            </p>
          </div>
        </div>
      </div>

      {/* MODAL CREATE / EDIT KUPON (LYNK.ID STYLE) */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto p-4 sm:p-6 rounded-2xl sm:rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Ticket className="w-5 h-5 text-primary" />
              <span>{editingCoupon ? 'Edit Kupon Diskon' : 'Buat Voucher / Kupon Baru'}</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Atur kode voucher, persentase diskon, kuota pemakaian, dan syarat minimal pembelian seperti di Lynk.id.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-5 pt-3">
            {/* Nama Kupon */}
            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Nama Voucher / Kupon *</Label>
              <Input
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="Contoh: Diskon Launching Ramadhan, Promo Spesial Guru"
                required
              />
            </div>

            {/* Kode Kupon + Generator */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-bold">Kode Voucher (Huruf Kapital &amp; Angka) *</Label>
                <button
                  type="button"
                  onClick={handleGenerateRandomCode}
                  className="text-xs text-primary font-bold hover:underline flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3 text-amber-500" /> Acak Kode
                </button>
              </div>
              <div className="relative">
                <Input
                  value={formData.code}
                  onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase().replace(/\s+/g, '') })}
                  placeholder="Contoh: HEMAT20, PROMO50K, AIBERKAH"
                  className="font-mono font-bold tracking-wider uppercase text-base"
                  required
                />
              </div>
              <p className="text-[11px] text-muted-foreground">
                Kode yang akan diketik oleh pembeli di kolom voucher halaman checkout.
              </p>
            </div>

            {/* Voucher Member */}
            <div className="flex items-center justify-between p-3 rounded-xl border border-2 border-violet-500/50 bg-violet-500/10">
              <div className="space-y-0.5">
                <Label className="text-xs font-bold">Tampilkan sebagai Voucher Member</Label>
                <p className="text-[11px] text-muted-foreground">
                  Member yang sudah login melihat popup voucher ini di halaman paket/produk targetnya dan bisa langsung memakainya. Tamu tidak melihat kodenya. Butuh SQL add_coupon_show_to_members.sql sudah dijalankan.
                </p>
              </div>
              <Switch
                checked={formData.show_to_members}
                onCheckedChange={v => setFormData({ ...formData, show_to_members: v })}
              />
            </div>


            {/* Tipe Diskon & Nilai */}
            <div className="p-4 rounded-2xl bg-muted/30 border border-border space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold">Tipe Diskon *</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, discount_type: 'percentage' })}
                      className={`h-9 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        formData.discount_type === 'percentage'
                          ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                          : 'bg-background hover:bg-muted text-muted-foreground'
                      }`}
                    >
                      <Percent className="w-3.5 h-3.5" />
                      <span>Persen (%)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, discount_type: 'fixed' })}
                      className={`h-9 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        formData.discount_type === 'fixed'
                          ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                          : 'bg-background hover:bg-muted text-muted-foreground'
                      }`}
                    >
                      <Banknote className="w-3.5 h-3.5" />
                      <span>Nominal (Rp)</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold">
                    {formData.discount_type === 'percentage' ? 'Besar Diskon (%) *' : 'Potongan Harga (Rp) *'}
                  </Label>
                  <Input
                    type="number"
                    min={1}
                    value={formData.discount_value}
                    onChange={e => setFormData({ ...formData, discount_value: parseFloat(e.target.value) || 0 })}
                    placeholder={formData.discount_type === 'percentage' ? 'Misal: 20' : 'Misal: 50000'}
                    required
                  />
                </div>
              </div>

              {/* LIVE SIMULATION PREVIEW INSIDE DISCOUNT BOX */}
              <div className="p-2.5 rounded-xl bg-background border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
                    <Calculator className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <span className="font-bold text-foreground block">
                      {simulation.hasTarget ? `Kalkulasi untuk "${simulation.title}":` : 'Simulasi Diskon (Contoh item Rp 100.000):'}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      Harga Normal {formatRupiah(simulation.basePrice)} - Diskon {formatRupiah(simulation.cut)} ({simulation.effectivePercent}% hemat)
                    </span>
                  </div>
                </div>
                <div className="text-right sm:border-l sm:pl-3 shrink-0">
                  <span className="text-[10px] text-muted-foreground block font-medium">Harga Akhir Pembeli:</span>
                  <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 font-mono">
                    {simulation.finalPrice <= 0 ? 'Rp 0 (GRATIS)' : formatRupiah(simulation.finalPrice)}
                  </span>
                </div>
              </div>
            </div>

            {/* Maksimal Diskon (Jika Persen) */}
            {formData.discount_type === 'percentage' && (
              <div className="space-y-2 p-3 rounded-xl border bg-background">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-xs font-bold">Batasi Maksimal Diskon (Cap Limit)</Label>
                    <p className="text-[11px] text-muted-foreground">
                      Contoh: Diskon 50% maksimal potongan Rp 50.000.
                    </p>
                  </div>
                  <Switch
                    checked={formData.has_max_discount}
                    onCheckedChange={v => setFormData({ ...formData, has_max_discount: v })}
                  />
                </div>
                {formData.has_max_discount && (
                  <div className="pt-2">
                    <Input
                      type="number"
                      value={formData.max_discount_amount}
                      onChange={e => setFormData({ ...formData, max_discount_amount: parseFloat(e.target.value) || 0 })}
                      placeholder="Nominal maksimal diskon (Rp)"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Minimal Pembelian */}
            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Minimal Pembelian (Rp)</Label>
              <Input
                type="number"
                value={formData.min_purchase_amount}
                onChange={e => setFormData({ ...formData, min_purchase_amount: parseFloat(e.target.value) || 0 })}
                placeholder="0 jika tanpa syarat minimal belanja"
              />
              <p className="text-[11px] text-muted-foreground">
                Kupon hanya bisa digunakan jika harga item sama atau lebih tinggi dari angka ini.
              </p>
            </div>

            {/* Kuota Pemakaian */}
            <div className="space-y-2 p-3 rounded-xl border bg-background">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-xs font-bold">Batasi Kuota Penggunaan Kupon</Label>
                  <p className="text-[11px] text-muted-foreground">
                    Jika dinonaktifkan, kupon bisa digunakan berkali-kali tanpa batas.
                  </p>
                </div>
                <Switch
                  checked={formData.has_quota}
                  onCheckedChange={v => setFormData({ ...formData, has_quota: v })}
                />
              </div>
              {formData.has_quota && (
                <div className="pt-2">
                  <Input
                    type="number"
                    min={1}
                    value={formData.max_uses}
                    onChange={e => setFormData({ ...formData, max_uses: parseInt(e.target.value, 10) || 1 })}
                    placeholder="Contoh: 100 pemakai pertama"
                  />
                </div>
              )}
            </div>

            {/* Masa Berlaku Promosi */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Tanggal Mulai (Opsional)</Label>
                <Input
                  type="date"
                  value={formData.start_date}
                  onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Tanggal Berakhir (Opsional)</Label>
                <Input
                  type="date"
                  value={formData.end_date}
                  onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                />
              </div>
            </div>

            {/* Cakupan / Berlaku Untuk (Target Kupon) */}
            <div className="space-y-3 p-4 rounded-2xl bg-muted/30 border border-border">
              <div className="space-y-1">
                <Label className="text-xs font-bold flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-primary" />
                  <span>Berlaku Untuk (Target Kupon) *</span>
                </Label>
                <p className="text-[11px] text-muted-foreground">
                  Tentukan apakah kupon ini berlaku secara global (kursus, produk, dan paket), kategori tertentu, atau khusus 1 kelas / produk / paket saja.
                </p>
              </div>

              <select
                value={formData.scope_type}
                onChange={e => {
                  const nextScope = e.target.value as CouponScope;
                  let defaultId = '';
                  let defaultName = '';
                  if (nextScope === 'specific_course' && courses.length > 0) {
                    defaultId = courses[0].id;
                    defaultName = courses[0].title;
                  } else if (nextScope === 'specific_product' && products.length > 0) {
                    defaultId = products[0].id;
                    defaultName = products[0].title;
                  } else if (nextScope === 'specific_package' && packages.length > 0) {
                    defaultId = packages[0].id;
                    defaultName = packages[0].title;
                  }
                  setFormData(prev => ({
                    ...prev,
                    scope_type: nextScope,
                    specific_item_id: defaultId,
                    specific_item_name: defaultName,
                  }));
                }}
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="all">Semua Kursus, Produk &amp; Paket Produk (Global)</option>
                <option value="all_courses">Semua Kursus Online (LMS)</option>
                <option value="all_products">Semua Produk Digital</option>
                <option value="all_packages">Semua Paket Produk</option>
                <option value="specific_course">Khusus 1 Kursus Tertentu Saja</option>
                <option value="specific_product">Khusus 1 Produk Tertentu Saja</option>
                <option value="specific_package">Khusus 1 Paket Produk Tertentu Saja</option>
              </select>

              {/* Dropdown jika pilih specific_course */}
              {formData.scope_type === 'specific_course' && (
                <div className="pt-2 space-y-1.5 animate-in fade-in-50 duration-200 border-t border-border/50">
                  <Label className="text-xs font-bold flex items-center gap-1 text-primary">
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Pilih Kursus Online Target *</span>
                  </Label>
                  <select
                    value={formData.specific_item_id}
                    onChange={e => {
                      const cId = e.target.value;
                      const found = courses.find(c => c.id === cId);
                      setFormData(prev => ({
                        ...prev,
                        specific_item_id: cId,
                        specific_item_name: found ? found.title : '',
                      }));
                    }}
                    className="w-full h-10 px-3 rounded-xl border border-primary/40 bg-background text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    required
                  >
                    <option value="">-- Pilih Kursus Online --</option>
                    {courses.map(course => (
                      <option key={course.id} value={course.id}>
                        {course.title} {course.price ? `(${formatRupiah(course.price)})` : '(Gratis)'}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-muted-foreground">
                    Kupon ini hanya bisa digunakan saat pembeli meng-checkout kursus di atas.
                  </p>
                </div>
              )}

              {/* Dropdown jika pilih specific_product */}
              {formData.scope_type === 'specific_product' && (
                <div className="pt-2 space-y-1.5 animate-in fade-in-50 duration-200 border-t border-border/50">
                  <Label className="text-xs font-bold flex items-center gap-1 text-primary">
                    <Package className="w-3.5 h-3.5" />
                    <span>Pilih Produk Digital Target *</span>
                  </Label>
                  <select
                    value={formData.specific_item_id}
                    onChange={e => {
                      const pId = e.target.value;
                      const found = products.find(p => p.id === pId);
                      setFormData(prev => ({
                        ...prev,
                        specific_item_id: pId,
                        specific_item_name: found ? found.title : '',
                      }));
                    }}
                    className="w-full h-10 px-3 rounded-xl border border-primary/40 bg-background text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    required
                  >
                    <option value="">-- Pilih Produk Digital --</option>
                    {products.map(product => (
                      <option key={product.id} value={product.id}>
                        {product.title} {product.price ? `(${formatRupiah(product.price)})` : ''}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-muted-foreground">
                    Kupon ini hanya bisa digunakan saat pembeli meng-checkout produk digital di atas.
                  </p>
                </div>
              )}


              {/* Dropdown jika pilih specific_package */}
              {formData.scope_type === 'specific_package' && (
                <div className="pt-2 space-y-1.5 animate-in fade-in-50 duration-200 border-t border-border/50">
                  <Label className="text-xs font-bold flex items-center gap-1 text-primary">
                    <Boxes className="w-3.5 h-3.5" />
                    <span>Pilih Paket Produk Target *</span>
                  </Label>
                  <select
                    value={formData.specific_item_id}
                    onChange={e => {
                      const pId = e.target.value;
                      const found = packages.find(p => p.id === pId);
                      setFormData(prev => ({
                        ...prev,
                        specific_item_id: pId,
                        specific_item_name: found ? found.title : '',
                      }));
                    }}
                    className="w-full h-10 px-3 rounded-xl border border-primary/40 bg-background text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    required
                  >
                    <option value="">-- Pilih Paket Produk --</option>
                    {packages.map(pkg => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.title} ({formatRupiah(pkg.price)}){pkg.is_active ? '' : ' — Draft'}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-muted-foreground">
                    {packages.length === 0
                      ? 'Belum ada paket produk. Buat dulu di menu Paket Produk.'
                      : 'Kupon ini hanya bisa digunakan saat pembeli meng-checkout paket produk di atas.'}
                  </p>
                </div>
              )}

              {/* CARD SIMULASI LENGKAP PENERAPAN KUPON KE TARGET ITEM */}
              {simulation.hasTarget && (
                <div className="mt-3 p-3.5 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-500/30 space-y-2.5 animate-in fade-in-50 duration-200">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      <Calculator className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>Kalkulasi Otomatis Harga Setelah Kupon:</span>
                    </div>
                    <Badge className="bg-emerald-600 text-white text-[10px] py-0 px-2 font-bold shrink-0">
                      Hemat {simulation.effectivePercent}%
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center">
                    <div className="p-2 rounded-xl bg-background/90 border border-border/60">
                      <span className="text-[10px] text-muted-foreground block font-medium">Harga Normal</span>
                      <span className="font-semibold text-xs text-foreground/80 line-through">
                        {formatRupiah(simulation.basePrice)}
                      </span>
                    </div>
                    <div className="p-2 rounded-xl bg-background/90 border border-emerald-500/20">
                      <span className="text-[10px] text-muted-foreground block font-medium">Potongan Kupon</span>
                      <span className="font-bold text-xs text-emerald-600 dark:text-emerald-400">
                        -{formatRupiah(simulation.cut)}
                      </span>
                    </div>
                    <div className="p-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 shadow-xs">
                      <span className="text-[10px] text-emerald-800 dark:text-emerald-200 font-bold block">Harga Akhir</span>
                      <span className="font-black text-sm text-emerald-700 dark:text-emerald-300 font-mono">
                        {simulation.finalPrice <= 0 ? 'GRATIS' : formatRupiah(simulation.finalPrice)}
                      </span>
                    </div>
                  </div>

                  <p className="text-[11px] text-muted-foreground text-center pt-0.5">
                    ✅ Pembeli hanya perlu membayar <strong className="text-foreground">{simulation.finalPrice <= 0 ? 'Rp 0 (Gratis)' : formatRupiah(simulation.finalPrice)}</strong> saat checkout item ini.
                  </p>
                </div>
              )}
            </div>

            {/* Status Aktif */}
            <div className="flex items-center justify-between p-3 rounded-xl border bg-muted/20">
              <div className="space-y-0.5">
                <Label className="text-xs font-bold">Aktifkan Voucher Ini Sekarang</Label>
                <p className="text-[11px] text-muted-foreground">
                  Pembeli dapat langsung menerapkan voucher ini di halaman checkout.
                </p>
              </div>
              <Switch
                checked={formData.is_active}
                onCheckedChange={v => setFormData({ ...formData, is_active: v })}
              />
            </div>

            <DialogFooter className="pt-2 gap-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="rounded-xl">
                Batal
              </Button>
              <Button type="submit" disabled={createCoupon.isPending || updateCoupon.isPending} className="rounded-xl font-bold">
                {editingCoupon ? 'Simpan Perubahan' : 'Buat Kupon'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* CONFIRM DELETE DIALOG */}
      <Dialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Hapus Kupon Diskon?</DialogTitle>
            <DialogDescription>
              Kupon yang dihapus tidak dapat digunakan lagi oleh pembeli saat checkout. Apakah Anda yakin?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeletingId(null)} className="rounded-xl">
              Batal
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                if (deletingId) {
                  await deleteCoupon.mutateAsync(deletingId);
                  setDeletingId(null);
                }
              }}
              className="rounded-xl font-bold"
            >
              Hapus Sekarang
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
