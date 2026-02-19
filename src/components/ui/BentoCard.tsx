import React from 'react';
import { cn } from '@/lib/utils';

interface BentoCardProps {
  children: React.ReactNode;
  className?: string;
  size?: 'full' | 'half';
  variant?: 'default' | 'glass' | 'accent' | 'gradient' | 'featured';
  onClick?: () => void;
  as?: 'div' | 'a';
  href?: string;
}

const variantStyles = {
  default: 'bg-card/80 border-border/60 md:backdrop-blur-md hover:bg-card hover:border-border',
  glass: 'bg-card/90 border-border/60 md:backdrop-blur-md hover:bg-card hover:border-border',
  accent: 'bg-card/80 border-border/50 md:backdrop-blur-md hover:bg-card hover:border-border',
  gradient: 'bg-gradient-to-br from-emerald-600/20 to-cyan-600/20 border-emerald-400/20 md:backdrop-blur-md hover:border-emerald-400/30',
  featured: 'bg-gradient-to-br from-emerald-600/30 via-teal-600/25 to-cyan-600/20 border-emerald-400/30 md:backdrop-blur-md hover:border-emerald-400/50 shadow-lg shadow-emerald-500/10',
};

export const BentoCard = React.memo(({
  children,
  className,
  size = 'full',
  variant = 'default',
  onClick,
  as = 'div',
  href,
}: BentoCardProps) => {
  const baseStyles = cn(
    'rounded-2xl border p-3 transition-[background-color,border-color,box-shadow] duration-200',
    'hover:shadow-lg hover:shadow-emerald-500/5',
    size === 'full' ? 'col-span-2' : 'col-span-1',
    variantStyles[variant],
    onClick && 'cursor-pointer',
    className
  );

  if (as === 'a' && href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={baseStyles}
      >
        {children}
      </a>
    );
  }

  return (
    <div className={baseStyles} onClick={onClick}>
      {children}
    </div>
  );
});

BentoCard.displayName = 'BentoCard';

export default BentoCard;
