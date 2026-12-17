import { useState, useMemo } from 'react';
import { PublicLayout } from '@/components/public/PublicLayout';
import { useProducts } from '@/hooks/useProducts';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Search, ShoppingCart, Lock, ExternalLink, ArrowRight, Download, ArrowUpRight } from 'lucide-react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import { ThumbnailFallback } from '@/components/ThumbnailFallback';
import { useSocialLocker } from '@/components/SocialLockerProvider';
import { useActivePackagesCatalog, type PackageProduct } from '@/hooks/usePackages';

const iconMap: Record<string, any> = { ShoppingCart, Lock, ExternalLink, ArrowRight, Download };

const formatPrice = (price: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);

type CatalogFilter = 'semua' | 'produk' | 'paket';

export default function AllProducts() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: products, isLoading: productsLoading } = useProducts();
  // Paket Tools AI aktif tampil menyatu di etalase ini; hanya metadata
  // publik paket, isi paket tetap khusus pemilik.
  const { data: packages, isLoading: packagesLoading } = useActivePackagesCatalog();
  const { interceptClick } = useSocialLocker();
  const [search, setSearch] = useState('');
  const kategoriParam = searchParams.get('kategori');
  const filter: CatalogFilter =
    kategoriParam === 'paket' ? 'paket' : kategoriParam === 'produk' ? 'produk' : 'semua';
  const setFilter = (next: CatalogFilter) => {
    setSearchParams(next === 'semua' ? {} : { kategori: next }, { replace: true });
  };
  const isLoading = productsLoading || packagesLoading;
  useTheme(); // to handle any global themes, though we override locally

  const filteredProducts = useMemo(() => {
    if (!products || filter === 'paket') return [];
    const q = search.toLowerCase();
    return products.filter(p =>
      p.title.toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q))
    );
  }, [products, search, filter]);

  const filteredPackages = useMemo(() => {
    if (!packages || filter === 'produk') return [];
    const q = search.toLowerCase();
    return packages.filter(p =>
      p.title.toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q))
    );
  }, [packages, search, filter]);

  const totalCount = (products?.length || 0) + (packages?.length || 0);
  const shownCount = filteredProducts.length + filteredPackages.length;

  return (
    <PublicLayout hideMobileHeader>
      <div className="portfolio-theme min-h-screen bg-portfolio-bg text-portfolio-highlight pb-24 font-manrope">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-12">
          
          <button 
            onClick={() => navigate('/')}
            className="md:hidden flex items-center gap-2 text-portfolio-highlight/70 hover:text-portfolio-highlight mb-8 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Kembali</span>
          </button>

          {/* Header Editorial */}
          <div className="mb-10 pt-4">
            <h1 className="font-sora text-4xl font-bold mb-4 tracking-tight">
              {filter === 'paket' ? 'Paket Tools AI' : 'Produk Digital'}
            </h1>
            <p className="text-lg opacity-80 max-w-2xl mb-8 leading-relaxed">
              {filter === 'paket'
                ? 'Paket tools AI siap pakai: skill, panduan, dan bonus dalam satu paket. Sekali bayar, dibuka di member area.'
                : 'Koleksi premium tools, template, Paket Tools AI, dan materi pembelajaran untuk meningkatkan produktivitas Anda.'}
            </p>
            
            <div className="flex flex-wrap items-center justify-between gap-8 border-t border-portfolio-surface/30 pt-6">
              <div className="flex gap-8">
                <div className="flex flex-col gap-1">
                  <span className="text-3xl font-sora font-bold">{totalCount}</span>
                  <span className="text-portfolio-accent uppercase tracking-wider text-xs font-bold">Produk & Paket Tersedia</span>
                </div>
              </div>
              
              {/* Search Box */}
              <div className="relative w-full md:w-auto md:min-w-[300px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-portfolio-accent" />
                <input
                  type="text"
                  placeholder="Cari produk..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full bg-portfolio-surface/20 border border-portfolio-surface/50 text-portfolio-highlight placeholder:text-portfolio-accent/70 text-sm rounded-full pl-10 pr-4 py-2.5 focus:outline-none focus:border-portfolio-accent/50 transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Filter kategori */}
          <div className="flex flex-wrap gap-2 mt-8" role="tablist" aria-label="Filter kategori">
            {([
              { value: 'semua', label: 'Semua' },
              { value: 'produk', label: 'Produk Digital' },
              { value: 'paket', label: 'Paket Tools AI' },
            ] as { value: CatalogFilter; label: string }[]).map((chip) => (
              <button
                key={chip.value}
                role="tab"
                aria-selected={filter === chip.value}
                onClick={() => setFilter(chip.value)}
                className={`min-h-[40px] rounded-full border px-4 text-sm font-semibold transition-colors ${
                  filter === chip.value
                    ? 'bg-portfolio-accent text-black border-portfolio-accent'
                    : 'border-portfolio-surface/50 text-portfolio-highlight/80 hover:border-portfolio-accent/60'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Grid Products (Match Portfolio Regular Grid) */}
          {isLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-x-8 md:gap-y-12 animate-pulse mt-12 md:mt-16">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="w-full aspect-[4/3] rounded-xl bg-portfolio-surface/50" />
              ))}
            </div>
          ) : shownCount === 0 ? (
            <div className="text-center py-32">
              <p className="text-portfolio-accent text-lg mb-2">Tidak ada produk ditemukan.</p>
              <p className="text-portfolio-highlight/50 text-sm">Coba gunakan kata kunci lain.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-x-8 md:gap-y-12 mt-12 md:mt-16">
              {filteredProducts.map((product, index) => {
                const Icon = iconMap[product.button_icon as string] || ShoppingCart;
                
                return (
                  <div 
                    key={product.id} 
                    className="flex flex-col group"
                  >
                    <div className="relative w-full aspect-[4/3] bg-portfolio-surface/20 rounded-xl overflow-hidden mb-5 border border-portfolio-surface/50 transition-colors group-hover:border-portfolio-accent/50 shadow-sm">
                      {product.image_url ? (
                        <img 
                          src={product.image_url} 
                          alt={product.title} 
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105"
                        />
                      ) : (
                        <ThumbnailFallback title={product.title} />
                      )}
                    </div>
                    
                    <div className="flex flex-col flex-1 px-1">
                      <div className="flex items-center gap-2 mb-2.5 text-[10px] font-bold uppercase tracking-wider text-portfolio-accent">
                        <span>{product.original_price && product.original_price > 0 ? (
                          <span className="line-through opacity-70 mr-1">{formatPrice(product.original_price)}</span>
                        ) : null}</span>
                        <span className="text-portfolio-highlight">
                          {product.price && product.price > 0 ? formatPrice(product.price) : 'GRATIS'}
                        </span>
                      </div>
                      
                      <h3 className="font-sora text-sm sm:text-base font-bold mb-3 group-hover:text-portfolio-accent transition-colors line-clamp-2 leading-tight">
                        {product.title}
                      </h3>
                      
                      {product.description && (
                        <p className="text-sm opacity-70 mb-5 line-clamp-2 leading-relaxed">
                          {product.description}
                        </p>
                      )}
                      
                      <div className="mt-auto">
                        {(!product.price || product.price <= 0) && product.link ? (
                          <a
                            href={product.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => {
                              interceptClick(e, {
                                url: product.link,
                                title: product.title,
                                section: 'free_products',
                              });
                            }}
                            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-portfolio-highlight border-b border-portfolio-highlight/30 pb-1 hover:border-portfolio-highlight hover:text-portfolio-accent transition-all group/link"
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{product.button_text || 'Download Gratis'}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
                          </a>
                        ) : (
                          <Link 
                            to={`/checkout?type=product&id=${product.id}`}
                            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-portfolio-highlight border-b border-portfolio-highlight/30 pb-1 hover:border-portfolio-highlight hover:text-portfolio-accent transition-all group/link"
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>Dapatkan Sekarang</span>
                            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              {filteredPackages.map((pkg: PackageProduct) => (
                <div key={`paket-${pkg.id}`} className="flex flex-col group">
                  <div className="relative w-full aspect-[4/3] bg-portfolio-surface/20 rounded-xl overflow-hidden mb-5 border border-portfolio-surface/50 transition-colors group-hover:border-portfolio-accent/50 shadow-sm">
                    {pkg.image_url ? (
                      <img
                        src={pkg.image_url}
                        alt={pkg.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105"
                      />
                    ) : (
                      <ThumbnailFallback title={pkg.title} />
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-black/70 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1">
                      Paket Tools AI
                    </span>
                  </div>
                  <div className="flex flex-col flex-1 px-1">
                    <div className="flex items-center gap-2 mb-2.5 text-[10px] font-bold uppercase tracking-wider text-portfolio-accent">
                      <span>{pkg.original_price && pkg.original_price > pkg.price ? (
                        <span className="line-through opacity-70 mr-1">{formatPrice(pkg.original_price)}</span>
                      ) : null}</span>
                      <span className="text-portfolio-highlight">
                        {pkg.price > 0 ? formatPrice(pkg.price) : 'GRATIS'}
                      </span>
                    </div>
                    <h3 className="font-sora text-sm sm:text-base font-bold mb-3 group-hover:text-portfolio-accent transition-colors line-clamp-2 leading-tight">
                      {pkg.title}
                    </h3>
                    {pkg.description && (
                      <p className="text-sm opacity-70 mb-5 line-clamp-2 leading-relaxed">
                        {pkg.description}
                      </p>
                    )}
                    <div className="mt-auto">
                      <Link
                        to={`/paket/${pkg.slug}`}
                        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-portfolio-highlight border-b border-portfolio-highlight/30 pb-1 hover:border-portfolio-highlight hover:text-portfolio-accent transition-all group/link"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Lihat Paket</span>
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
