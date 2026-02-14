import React from 'react';
import { ShoppingBag, ExternalLink, ChevronLeft, ChevronRight, ShoppingCart } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { useProducts } from '@/hooks/useProducts';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from '@/components/ui/carousel';

export const CompactProductsCard = React.memo(() => {
  const { data: products, isLoading: loading } = useProducts();

  if (loading) {
    return (
      <BentoCard size="full" variant="default">
        <div className="flex items-center gap-2 mb-3">
          <ShoppingBag className="w-4 h-4 text-amber-400/80" />
          <h3 className="text-sm font-semibold text-white/90">Digital Products</h3>
        </div>
        <div className="aspect-[4/3] rounded-xl bg-white/[0.03] animate-pulse" />
      </BentoCard>
    );
  }

  return (
    <BentoCard size="full" variant="default">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-4 h-4 text-amber-400/80" />
          <h3 className="text-sm font-semibold text-white/90">Digital Products</h3>
        </div>
      </div>
      
      <Carousel
        opts={{ align: 'start', loop: true }}
        className="w-full"
      >
        <CarouselContent className="!-ml-0 !gap-2" style={{ marginLeft: 0, gap: '8px' }}>
          {products?.map((product) => {
            const hasSale = product.original_price && product.original_price > (product.price || 0);
            return (
              <CarouselItem 
                key={product.id} 
                className="!pl-0 !pr-0 basis-[85%]"
                style={{ paddingLeft: 0, paddingRight: 0 }}
              >
                <div className="rounded-xl overflow-hidden bg-white/[0.03] border border-white/[0.06]">
                  {/* Product image */}
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img 
                      src={product.image_url} 
                      alt={product.title} 
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    {/* Price badge */}
                    <div className="absolute bottom-2 left-2 px-2 py-1 rounded-lg bg-slate-900/80 backdrop-blur-sm text-xs font-bold text-white">
                      Rp {(product.price || 0).toLocaleString('id-ID')}
                    </div>
                    {hasSale && (
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-red-500/90 text-[10px] font-bold text-white">
                        SALE
                      </div>
                    )}
                  </div>
                  {/* Product info */}
                  <div className="p-3">
                    <h4 className="text-sm font-semibold text-white mb-1 line-clamp-1">{product.title}</h4>
                    <p className="text-[11px] text-slate-400 line-clamp-2 mb-3">{product.description}</p>
                    {hasSale && (
                      <p className="text-[10px] text-slate-500 line-through mb-2">Rp {(product.original_price || 0).toLocaleString('id-ID')}</p>
                    )}
                    <a 
                      href={product.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-emerald-600/80 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      Beli Sekarang
                    </a>
                  </div>
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
        {products && products.length > 1 && (
          <>
            <CarouselPrevious className="left-1 h-7 w-7 bg-slate-900/70 border-white/10 text-white hover:bg-slate-900/90" />
            <CarouselNext className="right-1 h-7 w-7 bg-slate-900/70 border-white/10 text-white hover:bg-slate-900/90" />
          </>
        )}
      </Carousel>
    </BentoCard>
  );
});

CompactProductsCard.displayName = 'CompactProductsCard';
export default CompactProductsCard;
