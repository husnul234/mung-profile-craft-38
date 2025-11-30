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
    ? 'w-[320px] flex-shrink-0' 
    : variant === 'large'
    ? 'max-w-2xl'
    : 'w-full';

  return (
    <div className={`${cardClasses} bg-card rounded-xl border border-border overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300`}>
      <AspectRatio ratio={4/3}>
        <img
          src={product.image_url}
          alt={product.title}
          className="w-full h-full object-cover"
        />
      </AspectRatio>
      
      <div className="p-5 space-y-4">
        <h3 className="font-bold text-xl text-foreground line-clamp-2 min-h-[56px]">
          {product.title}
        </h3>
        
        {product.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 min-h-[40px]">
            {product.description}
          </p>
        )}
        
        <div className="space-y-1 py-2">
          {product.original_price && product.original_price > 0 && (
            <p className="text-sm text-red-500 line-through">
              {formatPrice(product.original_price)}
            </p>
          )}
          {product.price && product.price > 0 && (
            <p className="text-2xl font-bold text-green-600">
              {formatPrice(product.price)}
            </p>
          )}
        </div>
        
        <Button
          onClick={handleClick}
          className={`w-full ${buttonColor} h-12 text-base font-bold`}
          size="lg"
        >
          <Icon className="w-5 h-5 mr-2" />
          {product.button_text}
        </Button>
      </div>
    </div>
  );
}
