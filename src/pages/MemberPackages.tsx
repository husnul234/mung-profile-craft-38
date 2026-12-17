import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MemberLayout } from '@/components/member/MemberLayout';
import {
  useMyPackages, useActivePackagesCatalog, packageShowsProgress, formatRupiah,
  type MyPackage, type PackageProduct,
} from '@/hooks/usePackages';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Package, ArrowRight, CalendarDays, Layers, Lock, Search, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';

type FilterKey = 'all' | 'owned' | 'locked';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'Semua Paket' },
  { key: 'owned', label: 'Dimiliki' },
  { key: 'locked', label: 'Terkunci' },
];

function OwnedCard({ entry }: { entry: MyPackage }) {
  const { membership, pkg, itemCount, completedCount, progressAvailable } = entry;
  const showProgress = packageShowsProgress(pkg) && progressAvailable && itemCount > 0;
  const percent = itemCount ? Math.round((completedCount / itemCount) * 100) : 0;
  const ctaLabel = !showProgress
    ? 'Lihat Paket'
    : completedCount === 0
      ? 'Mulai'
      : completedCount >= itemCount
        ? 'Lihat Paket'
        : 'Lanjutkan';

  return (
    <div className="border rounded-xl overflow-hidden bg-card flex flex-col">
      {pkg.image_url ? (
        <img src={pkg.image_url} alt={pkg.title} className="h-36 w-full object-cover" loading="lazy" />
      ) : (
        <div className="h-36 w-full bg-muted flex items-center justify-center">
          <Package className="w-10 h-10 text-muted-foreground" />
        </div>
      )}
      <div className="p-4 space-y-2 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-semibold leading-snug">{pkg.title}</h2>
          {pkg.has_license && <Badge variant="secondary" className="shrink-0">Ada Lisensi</Badge>}
        </div>
        {pkg.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">{pkg.description}</p>
        )}
        {showProgress && (
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-foreground">
                {completedCount >= itemCount
                  ? 'Semua selesai'
                  : `${completedCount} dari ${itemCount} selesai`}
              </span>
              <span className="text-muted-foreground">{percent}%</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        )}
        <div className="text-xs text-muted-foreground space-y-1 pt-1">
          <p className="flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" /> {itemCount} isi paket
          </p>
          <p className="flex items-center gap-1">
            <CalendarDays className="w-3.5 h-3.5" />
            Akses sejak {new Date(membership.granted_at).toLocaleDateString('id-ID', {
              day: 'numeric', month: 'long', year: 'numeric',
            })}
          </p>
        </div>
        <Button asChild className="mt-auto w-full min-h-[44px]">
          <Link to={`/member/packages/${pkg.id}`}>
            {ctaLabel} <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

function LockedCard({ pkg }: { pkg: PackageProduct }) {
  const hasDiscount = (pkg.original_price ?? 0) > (pkg.price ?? 0);
  return (
    <div className="group border border-border/80 rounded-xl overflow-hidden bg-card flex flex-col opacity-95 hover:opacity-100 hover:border-muted-foreground/40 transition-all">
      <div className="relative">
        {pkg.image_url ? (
          <img
            src={pkg.image_url}
            alt={pkg.title}
            className="h-36 w-full object-cover grayscale-[25%] opacity-80 group-hover:opacity-100 transition"
            loading="lazy"
          />
        ) : (
          <div className="h-36 w-full bg-muted flex items-center justify-center">
            <Package className="w-10 h-10 text-muted-foreground" />
          </div>
        )}
        <Badge variant="secondary" className="absolute top-3 left-3 gap-1 shadow-sm border border-border">
          <Lock className="w-3 h-3 text-amber-500" /> Terkunci
        </Badge>
        {pkg.has_license && (
          <Badge variant="secondary" className="absolute top-3 right-3 shadow-sm">Ada Lisensi</Badge>
        )}
      </div>
      <div className="p-4 space-y-2 flex-1 flex flex-col">
        <h2 className="font-semibold leading-snug">{pkg.title}</h2>
        {pkg.description && (
          <p className="text-sm text-muted-foreground line-clamp-3">{pkg.description}</p>
        )}
        <div className="pt-1 mt-auto space-y-3">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            {pkg.price > 0 ? (
              <>
                <span className="text-lg font-bold">{formatRupiah(pkg.price)}</span>
                {hasDiscount && (
                  <span className="text-sm text-muted-foreground line-through">
                    {formatRupiah(pkg.original_price)}
                  </span>
                )}
              </>
            ) : (
              <span className="text-lg font-bold text-emerald-500">Gratis</span>
            )}
          </div>
          <Button asChild variant="secondary" className="w-full min-h-[44px]">
            <Link to={`/paket/${pkg.slug}`}>
              <Eye className="w-4 h-4 mr-1.5" /> Lihat Paket
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

const MemberPackages = () => {
  const { data: owned, isLoading: loadingOwned, error } = useMyPackages();
  const { data: catalog, isLoading: loadingCatalog } = useActivePackagesCatalog();
  const [filter, setFilter] = useState<FilterKey>('all');
  const [search, setSearch] = useState('');

  const isLoading = loadingOwned || loadingCatalog;

  const ownedIds = useMemo(
    () => new Set((owned || []).map((o) => o.pkg.id)),
    [owned],
  );
  const locked = useMemo(
    () => (catalog || []).filter((p) => !ownedIds.has(p.id)),
    [catalog, ownedIds],
  );

  const q = search.trim().toLowerCase();
  const match = (title: string, desc?: string | null) =>
    !q || title.toLowerCase().includes(q) || (desc || '').toLowerCase().includes(q);

  const visibleOwned = (owned || []).filter((o) => match(o.pkg.title, o.pkg.description));
  const visibleLocked = locked.filter((p) => match(p.title, p.description));
  const showOwned = filter !== 'locked';
  const showLocked = filter !== 'owned';
  const nothingVisible =
    (!showOwned || visibleOwned.length === 0) && (!showLocked || visibleLocked.length === 0);
  const noPackagesAtAll = !isLoading && (owned?.length || 0) === 0 && locked.length === 0;

  return (
    <MemberLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Package className="w-6 h-6" /> Paket Saya
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Paket yang sudah kamu miliki ada di atas. Paket lain tetap bisa kamu intip
            isinya — buka aksesnya untuk mulai memakai.
          </p>
        </div>

        {/* Filter + pencarian, meniru pola LMS member */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {FILTERS.map((f) => (
              <Button
                key={f.key}
                variant={filter === f.key ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter(f.key)}
                className={cn(
                  'rounded-full text-xs whitespace-nowrap h-9 min-h-[40px] px-3.5 shrink-0',
                  filter === f.key ? 'font-semibold' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {f.label}
                {f.key === 'owned' && !isLoading ? ` (${owned?.length || 0})` : ''}
                {f.key === 'locked' && !isLoading ? ` (${locked.length})` : ''}
              </Button>
            ))}
          </div>
          <div className="relative w-full sm:w-64 shrink-0">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Cari paket..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-10 min-h-[40px] rounded-full text-sm bg-card"
            />
          </div>
        </div>

        {isLoading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-56 w-full" />
            ))}
          </div>
        )}

        {error && (
          <div className="border rounded-xl p-6 text-sm">
            <p className="font-medium">Paketmu belum bisa dimuat.</p>
            <p className="text-muted-foreground mt-1">
              Coba muat ulang halaman ini. Kalau masih gagal, hubungi admin ya.
            </p>
          </div>
        )}

        {!isLoading && !error && noPackagesAtAll && (
          <div className="border rounded-xl p-8 text-center space-y-3">
            <Package className="w-10 h-10 mx-auto text-muted-foreground" />
            <p className="font-medium">Belum ada paket tersedia</p>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Paket yang kamu beli akan muncul di sini lengkap dengan isinya.
              Kalau kamu baru saja membeli, tunggu sebentar lalu muat ulang halaman ini.
            </p>
            <Button asChild>
              <Link to="/products">Lihat Produk</Link>
            </Button>
          </div>
        )}

        {!isLoading && !error && !noPackagesAtAll && nothingVisible && (
          <div className="border border-dashed rounded-xl p-8 text-center space-y-3">
            <Search className="w-10 h-10 mx-auto text-muted-foreground/60" />
            <p className="font-medium">Tidak ada paket yang cocok</p>
            <p className="text-sm text-muted-foreground">
              Coba ubah kata kunci pencarian atau filter di atas.
            </p>
            {search && (
              <Button variant="outline" size="sm" onClick={() => setSearch('')}>
                Reset Pencarian
              </Button>
            )}
          </div>
        )}

        {!isLoading && !error && showOwned && visibleOwned.length > 0 && (
          <section className="space-y-3">
            {filter === 'all' && visibleLocked.length > 0 && (
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Paket yang kamu miliki
              </h2>
            )}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleOwned.map((entry) => (
                <OwnedCard key={entry.membership.id} entry={entry} />
              ))}
            </div>
          </section>
        )}

        {!isLoading && !error && showLocked && visibleLocked.length > 0 && (
          <section className="space-y-3">
            {filter === 'all' && visibleOwned.length > 0 && (
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Paket lainnya — intip dulu, buka akses untuk memakai
              </h2>
            )}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleLocked.map((pkg) => (
                <LockedCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </section>
        )}
      </div>
    </MemberLayout>
  );
};

export default MemberPackages;
