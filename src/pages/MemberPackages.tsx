import React from 'react';
import { Link } from 'react-router-dom';
import { MemberLayout } from '@/components/member/MemberLayout';
import { useMyPackages, packageShowsProgress } from '@/hooks/usePackages';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Package, ArrowRight, CalendarDays, Layers } from 'lucide-react';

const MemberPackages = () => {
  const { data, isLoading, error } = useMyPackages();

  return (
    <MemberLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Package className="w-6 h-6" /> Paket Saya
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Semua paket yang sudah kamu miliki. Klik paket untuk membuka isinya.
          </p>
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

        {!isLoading && !error && (data?.length || 0) === 0 && (
          <div className="border rounded-xl p-8 text-center space-y-3">
            <Package className="w-10 h-10 mx-auto text-muted-foreground" />
            <p className="font-medium">Kamu belum punya paket</p>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Paket yang kamu beli akan muncul di sini lengkap dengan isinya.
              Kalau kamu baru saja membeli, tunggu sebentar lalu muat ulang halaman ini.
            </p>
            <Button asChild>
              <Link to="/products">Lihat Produk</Link>
            </Button>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(data || []).map(({ membership, pkg, itemCount, completedCount, progressAvailable }) => {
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
            <div key={membership.id} className="border rounded-xl overflow-hidden bg-card flex flex-col">
              {pkg.image_url ? (
                <img src={pkg.image_url} alt={pkg.title} className="h-36 w-full object-cover" />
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
          })}
        </div>
      </div>
    </MemberLayout>
  );
};

export default MemberPackages;
