import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from '@/integrations/supabase/types';
import { ProductCarousel } from '@/components/ProductCarousel';
import { Skeleton } from '@/components/ui/skeleton';
import { Briefcase } from 'lucide-react';

type ContentBlock = Tables<'content_blocks'>;
type Product = Tables<'products'>;

interface ProductsBlockProps {
  block: ContentBlock;
  layoutStyle?: string;
}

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

  const images = products.map(p => p.image_url);
  const imageLinks = products.reduce((acc, p) => {
    acc[p.image_url] = p.link;
    return acc;
  }, {} as Record<string, string>);

  const defaultLink = products[0]?.link || '#';

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
        <Briefcase className="w-6 h-6" />
        {block.title}
      </h2>
      <div className="bg-card rounded-lg border border-border p-4 shadow-sm">
        <ProductCarousel images={images} imageLinks={imageLinks} linkUrl={defaultLink} />
      </div>
    </div>
  );
}
