import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, ShoppingCart, Lock, ArrowRight, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { ThumbnailFallback } from './ThumbnailFallback';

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

export const ProductCard = React.memo(({ product, variant = 'default' }: ProductCardProps) => {
  const navigate = useNavigate();
  const Icon = iconMap[product.button_icon as keyof typeof iconMap] || ShoppingCart;
  const buttonColor = colorMap[product.button_color as keyof typeof colorMap] || colorMap.green;
  
  const handleClick = () => {
    if (product.id) {
      navigate(`/checkout?type=product&id=${product.id}`);
      return;
    }
    if (product.link) {
      window.open(product.link, '_blank', 'noopener,noreferrer');
    }
  };

  const cardClasses = variant === 'compact' 
    ? 'w-full flex-shrink-0 min-w-0' 
    : variant === 'large'
    ? 'max-w-xl'
    : 'w-full';

  return (
    <div className={`${cardClasses} bg-card rounded-xl border border-border overflow-hidden shadow-md md:shadow-lg hover:shadow-lg md:hover:shadow-xl transition-all duration-300`}>
      <AspectRatio ratio={4/3}>
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.title}
            className="w-full h-full object-cover"
            loading="lazy"
            decoding="async"
            width="320"
            height="240"
          />
        ) : (
          <ThumbnailFallback title={product.title} />
        )}
      </AspectRatio>

      <div className="p-3 space-y-2">
        <div>
          <h3 className="font-bold text-sm text-foreground line-clamp-2">
            {product.title}
          </h3>
          {product.description && (
            <p className="text-xs text-muted-foreground line-clamp-2">
              {product.description}
            </p>
          )}
        </div>

        <div className="flex items-end justify-between gap-2 pt-1">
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
  );
});
