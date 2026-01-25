import React from 'react';
import { ShoppingBag, ExternalLink } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';

interface Product {
  title: string;
  image: string;
  price?: number;
  link: string;
}

interface CompactProductsCardProps {
  products?: Product[];
}

const defaultProducts: Product[] = [
  { title: "Modul 1", image: "/products/product-1.jpg", price: 50000, link: "https://lynk.id/digiproshop" },
  { title: "Modul 2", image: "/products/product-2.jpg", price: 75000, link: "https://lynk.id/digiproshop" },
  { title: "Modul 3", image: "/products/product-3.jpg", price: 100000, link: "https://lynk.id/digiproshop" },
  { title: "Modul 4", image: "/products/product-4.jpg", price: 125000, link: "https://lynk.id/digiproshop" },
];

export const CompactProductsCard = React.memo(({ products = defaultProducts }: CompactProductsCardProps) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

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
      
      <div className="grid grid-cols-4 gap-1.5">
        {products.slice(0, 4).map((product, index) => (
          <a
            key={index}
            href={product.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group"
          >
            <div className="aspect-square rounded-lg overflow-hidden bg-white/[0.03] mb-1">
              <img 
                src={product.image} 
                alt={product.title}
                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                loading="lazy"
              />
            </div>
            {product.price && (
              <p className="text-[9px] text-amber-400/70 text-center truncate">
                {formatPrice(product.price)}
              </p>
            )}
          </a>
        ))}
      </div>
    </BentoCard>
  );
});

CompactProductsCard.displayName = 'CompactProductsCard';

export default CompactProductsCard;
