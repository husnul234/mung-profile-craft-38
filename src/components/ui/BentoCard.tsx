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
  default: 'bg-white/[0.03] border-white/[0.08] backdrop-blur-md hover:bg-white/[0.05] hover:border-white/[0.15]',
  glass: 'bg-white/[0.05] border-white/[0.08] backdrop-blur-md hover:bg-white/[0.08] hover:border-white/[0.15]',
  accent: 'bg-slate-800/60 border-slate-700/50 backdrop-blur-md hover:bg-slate-800/80 hover:border-slate-600/60',
  gradient: 'bg-gradient-to-br from-emerald-600/20 to-cyan-600/20 border-emerald-400/20 backdrop-blur-md hover:border-emerald-400/30',
  featured: 'bg-gradient-to-br from-emerald-600/30 via-teal-600/25 to-cyan-600/20 border-emerald-400/30 backdrop-blur-md hover:border-emerald-400/50 shadow-lg shadow-emerald-500/10',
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
    'rounded-2xl border p-3 transition-all duration-300',
    'hover:shadow-lg hover:shadow-emerald-500/5 hover:-translate-y-[2px]',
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
