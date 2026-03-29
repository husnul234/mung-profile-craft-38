import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from '@/integrations/supabase/types';
import { ProductCard } from '@/components/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Briefcase, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';

type ContentBlock = Tables<'content_blocks'>;
type Product = Tables<'products'>;

interface ProductsBlockProps {
  block: ContentBlock;
  layoutStyle?: string;
}

const MAX_CAROUSEL_ITEMS = 6;

export function ProductsBlock({ block, layoutStyle = 'default' }: ProductsBlockProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('order_index', { ascending: true });

      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Skeleton className="h-64 w-full" />;
  }

  if (products.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Briefcase className="w-6 h-6" />
          {block.title}
        </h2>
        <div className="bg-card rounded-lg border border-border p-8 text-center">
          <p className="text-muted-foreground">Belum ada produk yang ditampilkan.</p>
        </div>
      </div>
    );
  }

  const displayProducts = products.slice(0, MAX_CAROUSEL_ITEMS);
  const hasMore = products.length > MAX_CAROUSEL_ITEMS;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Briefcase className="w-6 h-6" />
          {block.title}
        </h2>
        {hasMore && (
          <Link to="/products" className="flex items-center gap-1 text-sm text-primary hover:underline">
            Lihat Semua <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>
      {layoutStyle === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : layoutStyle === 'compact' ? (
        <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
          {displayProducts.map(product => (
            <ProductCard key={product.id} product={product} variant="compact" />
          ))}
        </div>
      ) : layoutStyle === 'large_image' ? (
        <div className="flex justify-center">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl">
            {displayProducts.map(product => (
              <ProductCard key={product.id} product={product} variant="large" />
            ))}
          </div>
        </div>
      ) : (
        <Carousel className="w-full max-w-full" opts={{ loop: true, align: "start" }}>
          <CarouselContent className="-ml-2">
            {displayProducts.map(product => (
              <CarouselItem key={product.id} className="pl-2 basis-[85%]">
                <ProductCard product={product} />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="left-2" />
          <CarouselNext className="right-2" />
        </Carousel>
      )}
    </div>
  );
}
