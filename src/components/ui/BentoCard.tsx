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
  default: 'bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.06]',
  glass: 'bg-white/[0.05] border-white/[0.08] backdrop-blur-sm hover:bg-white/[0.08]',
  accent: 'bg-slate-800/60 border-slate-700/50 hover:bg-slate-800/80',
  gradient: 'bg-gradient-to-br from-purple-600/20 to-blue-600/20 border-purple-400/20 hover:border-purple-400/30',
  featured: 'bg-gradient-to-br from-violet-600/30 via-purple-600/25 to-fuchsia-600/20 border-violet-400/30 hover:border-violet-400/50 shadow-lg shadow-violet-500/10',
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
    'rounded-xl border p-3 transition-all duration-200',
    'hover:shadow-lg hover:shadow-black/10',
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
