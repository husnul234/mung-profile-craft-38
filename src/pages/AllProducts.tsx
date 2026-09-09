import { useState, useMemo } from 'react';
import { PublicLayout } from '@/components/public/PublicLayout';
import { useProducts } from '@/hooks/useProducts';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { ShoppingBag, ArrowLeft, Search, ShoppingCart, Lock, ExternalLink, ArrowRight, Download } from 'lucide-react';
import { Link } from 'react-router-dom';

const ITEMS_PER_PAGE = 9;

const iconMap: Record<string, any> = { ShoppingCart, Lock, ExternalLink, ArrowRight, Download };
const colorMap: Record<string, string> = {
  green: 'bg-green-600 hover:bg-green-700 text-white',
  blue: 'bg-blue-600 hover:bg-blue-700 text-white',
  red: 'bg-red-600 hover:bg-red-700 text-white',
  purple: 'bg-purple-600 hover:bg-purple-700 text-white',
  orange: 'bg-orange-600 hover:bg-orange-700 text-white',
  pink: 'bg-pink-600 hover:bg-pink-700 text-white',
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);

const AllProducts = () => {
  const { data: products, isLoading } = useProducts();
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!products) return [];
    const q = search.toLowerCase();
    return products.filter(p =>
      p.title.toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q))
    );
  }, [products, search]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <ShoppingBag className="w-6 h-6 text-amber-400" />
          <h1 className="text-2xl font-bold text-foreground">Semua Produk</h1>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Cari produk..."
            value={search}
            onChange={e => handleSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Count */}
        {!isLoading && filtered.length > 0 && (
          <p className="text-sm text-muted-foreground mb-4">
            {filtered.length} produk ditemukan
          </p>
        )}

        {/* Content */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-64 w-full rounded-xl" />
            ))}
          </div>
        ) : paginated.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
              {paginated.map(product => {
                const Icon = iconMap[product.button_icon as string] || ShoppingCart;
                const btnColor = colorMap[product.button_color as string] || colorMap.green;
                const isExpanded = expandedId === product.id;

                return (
                  <div key={product.id} className="bg-card rounded-xl border border-border overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 flex flex-col">
                    <AspectRatio ratio={4 / 3}>
                      <img
                        src={product.image_url}
                        alt={product.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </AspectRatio>

                    <div className="p-4 flex flex-col flex-1 gap-2">
                      <h3 className="font-bold text-sm text-foreground line-clamp-2">{product.title}</h3>

                      {product.description && (
                        <div>
                          <p className={`text-xs text-muted-foreground ${isExpanded ? '' : 'line-clamp-2'}`}>
                            {product.description}
                          </p>
                          {product.description.length > 80 && (
                            <button
                              onClick={() => setExpandedId(isExpanded ? null : product.id)}
                              className="text-xs text-primary hover:underline mt-1"
                            >
                              {isExpanded ? 'Lebih sedikit' : 'Selengkapnya'}
                            </button>
                          )}
                        </div>
                      )}

                      <div className="flex items-end justify-between gap-2 mt-auto pt-2">
                        <div className="flex flex-col leading-tight">
                          {product.original_price && product.original_price > 0 && (
                            <span className="text-[10px] text-red-500 line-through">
                              {formatPrice(product.original_price)}
                            </span>
                          )}
                          {product.price && product.price > 0 && (
                            <span className="text-sm font-bold text-foreground">
                              {formatPrice(product.price)}
                            </span>
                          )}
                        </div>
                        <Button
                          onClick={() => window.open(product.link, '_blank', 'noopener,noreferrer')}
                          className={`${btnColor} h-8 px-3 text-[11px] font-bold flex-shrink-0`}
                          size="sm"
                        >
                          <Icon className="w-3.5 h-3.5 mr-1.5" />
                          {product.button_text}
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                      />
                    </PaginationItem>
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <PaginationItem key={i}>
                        <PaginationLink
                          isActive={currentPage === i + 1}
                          onClick={() => setCurrentPage(i + 1)}
                          className="cursor-pointer"
                        >
                          {i + 1}
                        </PaginationLink>
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      <PaginationNext
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </>
        ) : (
          <div className="bg-card rounded-lg border border-border p-8 text-center">
            <p className="text-muted-foreground">
              {search ? 'Tidak ada produk yang cocok dengan pencarian.' : 'Belum ada produk yang ditampilkan.'}
            </p>
          </div>
        )}
      </div>
    </PublicLayout>
  );
};

export default AllProducts;
