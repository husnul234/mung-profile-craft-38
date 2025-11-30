import { ExternalLink, ShoppingCart, Lock, ArrowRight, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AspectRatio } from '@/components/ui/aspect-ratio';

interface Product {
  id: string;
  title: string;
  description?: string | null;
  image_url: string;
  link: string;
  price?: number | null;
  original_price?: number | null;
  button_text: string;
  button_color: string;
  button_icon: string;
}

interface ProductCardProps {
  product: Product;
  variant?: 'default' | 'compact' | 'large';
}

const iconMap = {
  ShoppingCart,
  Lock,
  ExternalLink,
  ArrowRight,
  Download,
};

const colorMap = {
  green: 'bg-green-600 hover:bg-green-700 text-white',
  blue: 'bg-blue-600 hover:bg-blue-700 text-white',
  red: 'bg-red-600 hover:bg-red-700 text-white',
  purple: 'bg-purple-600 hover:bg-purple-700 text-white',
  orange: 'bg-orange-600 hover:bg-orange-700 text-white',
  pink: 'bg-pink-600 hover:bg-pink-700 text-white',
};

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(price);
};

export function ProductCard({ product, variant = 'default' }: ProductCardProps) {
  const Icon = iconMap[product.button_icon as keyof typeof iconMap] || ShoppingCart;
  const buttonColor = colorMap[product.button_color as keyof typeof colorMap] || colorMap.green;
  
  const handleClick = () => {
    window.open(product.link, '_blank', 'noopener,noreferrer');
  };

  const cardClasses = variant === 'compact' 
    ? 'w-[240px] flex-shrink-0' 
    : variant === 'large'
    ? 'max-w-xl'
    : 'w-full';

  return (
    <div className={`${cardClasses} relative rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300`}>
      <AspectRatio ratio={3/4}>
        <div className="relative w-full h-full">
          <img
            src={product.image_url}
            alt={product.title}
            className="absolute inset-0 w-full h-full object-cover"
          />

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/95 via-background/80 to-transparent p-3 space-y-2">
            <div>
              <h3 className="font-bold text-sm text-foreground line-clamp-1">
                {product.title}
              </h3>
              {product.description && (
                <p className="text-[11px] text-muted-foreground line-clamp-1">
                  {product.description}
                </p>
              )}
            </div>

            <div className="flex items-end justify-between gap-2">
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
                onClick={handleClick}
                className={`${buttonColor} h-8 px-3 text-[11px] font-bold flex-shrink-0`}
                size="sm"
              >
                <Icon className="w-3.5 h-3.5 mr-1.5" />
                {product.button_text}
              </Button>
            </div>
          </div>
        </div>
      </AspectRatio>
    </div>
  );
}
