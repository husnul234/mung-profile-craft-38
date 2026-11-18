import React from 'react';
import { ShoppingBag, ShoppingCart, ArrowRight } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { useProducts } from '@/hooks/useProducts';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useSocialLocker } from '@/components/SocialLockerProvider';
import { Link } from 'react-router-dom';
import { ThumbnailFallback } from './ThumbnailFallback';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from '@/components/ui/carousel';

const MAX_CAROUSEL_ITEMS = 6;

export const CompactProductsCard = React.memo(() => {
  const { data: products, isLoading: loading } = useProducts();
  const { trackClick } = useAnalytics();
  const { interceptClick } = useSocialLocker();

  if (loading) {
    return (
      <BentoCard size="full" variant="default">
        <div className="flex items-center gap-2 mb-3">
          <ShoppingBag className="w-4 h-4 text-amber-400/80" />
          <h3 className="text-sm font-semibold text-foreground/90">Digital Products</h3>
        </div>
        <div className="aspect-[4/3] rounded-xl bg-muted animate-pulse" />
      </BentoCard>
    );
  }

  const displayProducts = products?.slice(0, MAX_CAROUSEL_ITEMS);
  const hasMore = (products?.length || 0) > MAX_CAROUSEL_ITEMS;

  return (
    <BentoCard size="full" variant="default">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-4 h-4 text-amber-400/80" />
          <h3 className="text-sm font-semibold text-foreground/90">Digital Products</h3>
        </div>
        {hasMore && (
          <Link to="/products" className="flex items-center gap-1 text-xs text-primary hover:underline">
            Lihat Semua <ArrowRight className="w-3 h-3" />
          </Link>
        )}
      </div>
      
      <Carousel opts={{ align: 'start', loop: true }} className="w-full">
        <CarouselContent className="!-ml-0 !gap-2" style={{ marginLeft: 0, gap: '8px' }}>
          {displayProducts?.map((product) => {
            const hasSale = product.original_price && product.original_price > (product.price || 0);
            return (
              <CarouselItem 
                key={product.id} 
                className="!pl-0 !pr-0 basis-[85%]"
                style={{ paddingLeft: 0, paddingRight: 0 }}
              >
                <div className="rounded-xl overflow-hidden bg-card border border-border/60">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    {product.image_url ? (
                      <img 
                        src={product.image_url} 
                        alt={product.title} 
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <ThumbnailFallback title={product.title} />
                    )}
                    <div className="absolute bottom-2 left-2 px-2 py-1 rounded-lg bg-slate-900/80 backdrop-blur-sm text-xs font-bold text-white">
                      {product.price && product.price > 0
                        ? `Rp ${product.price.toLocaleString('id-ID')}`
                        : 'GRATIS'}
                    </div>
                    {hasSale && (
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-red-500/90 text-[10px] font-bold text-white">
                        SALE
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <h4 className="text-sm font-semibold text-foreground mb-1 line-clamp-1">{product.title}</h4>
                    <p className="text-[11px] text-muted-foreground line-clamp-2 mb-3">{product.description}</p>
                    {hasSale && (
                      <p className="text-[10px] text-muted-foreground/70 line-through mb-2">Rp {(product.original_price || 0).toLocaleString('id-ID')}</p>
                    )}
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
                            onUnlocked: () => trackClick('products_section', 'free_download', product.id, product.title),
                          });
                        }}
                        className="flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-emerald-600/80 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        {product.button_text || 'Download Gratis'}
                      </a>
                    ) : (
                      <Link 
                        to={`/checkout?type=product&id=${product.id}`}
                        onClick={() => trackClick('products_section', 'buy_click', product.id, product.title)}
                        className="flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-emerald-600/80 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        Beli Sekarang
                      </Link>
                    )}
                  </div>
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
        {displayProducts && displayProducts.length > 1 && (
          <>
            <CarouselPrevious className="left-1 h-7 w-7 bg-muted border-border text-foreground hover:bg-muted/80" />
            <CarouselNext className="right-1 h-7 w-7 bg-muted border-border text-foreground hover:bg-muted/80" />
          </>
        )}
      </Carousel>
    </BentoCard>
  );
});

CompactProductsCard.displayName = 'CompactProductsCard';
export default CompactProductsCard;
