import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { PublicLayout } from '@/components/public/PublicLayout';
import { usePublicPackage, formatRupiah } from '@/hooks/usePackages';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Package, ShoppingCart, KeyRound, ArrowLeft } from 'lucide-react';

const PublicPackage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: pkg, isLoading, error } = usePublicPackage(slug);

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
          </div>
        )}
      </div>
    </PublicLayout>
  );
};

export default PublicPackage;
