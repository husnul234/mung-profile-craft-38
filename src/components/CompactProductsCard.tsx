import React from 'react';
import { ShoppingBag, ExternalLink } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { useProducts } from '@/hooks/useProducts';
import { ProductCard } from './ProductCard';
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
        <div className="flex items-center gap-2 mb-2">
          <ShoppingBag className="w-4 h-4 text-amber-400/80" />
          <h3 className="text-sm font-medium text-white/90">Produk Digital</h3>
        </div>
        <div className="flex gap-2 overflow-hidden">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex-shrink-0 w-[85%] aspect-[4/3] rounded-lg bg-white/[0.03] animate-pulse" />
          ))}
        </div>
      </BentoCard>
    );
  }

  return (
    <BentoCard size="full" variant="default">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-4 h-4 text-amber-400/80" />
          <h3 className="text-sm font-medium text-white/90">Produk Digital</h3>
        </div>
        <a 
          href="https://lynk.id/digiproshop" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-[10px] text-white/50 hover:text-white/70 flex items-center gap-1"
        >
          Lihat semua <ExternalLink className="w-2.5 h-2.5" />
        </a>
      </div>
      
      <Carousel
        opts={{
          align: 'start',
          loop: true,
        }}
        className="w-full"
      >
        <CarouselContent 
          className="!-ml-0 !gap-2"
          style={{ marginLeft: 0, gap: '8px' }}
        >
          {products?.map((product) => (
            <CarouselItem 
              key={product.id} 
              className="!pl-0 !pr-0 basis-[85%]"
              style={{ paddingLeft: 0, paddingRight: 0 }}
            >
              <ProductCard 
                product={{
                  id: product.id,
                  title: product.title,
                  description: product.description,
                  image_url: product.image_url,
                  link: product.link,
                  price: product.price,
                  original_price: product.original_price,
                  button_text: product.button_text || 'BELI',
                  button_color: product.button_color || 'green',
                  button_icon: product.button_icon || 'ShoppingCart',
                }}
                variant="compact"
              />
            </CarouselItem>
          ))}
        </CarouselContent>
        {products.length > 1 && (
          <>
            <CarouselPrevious className="left-1 h-6 w-6 bg-black/50 border-white/10 text-white hover:bg-black/70" />
            <CarouselNext className="right-1 h-6 w-6 bg-black/50 border-white/10 text-white hover:bg-black/70" />
          </>
        )}
      </Carousel>
    </BentoCard>
  );
});

CompactProductsCard.displayName = 'CompactProductsCard';

export default CompactProductsCard;
