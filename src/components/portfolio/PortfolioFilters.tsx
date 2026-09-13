import React from 'react';
import { cn } from '@/lib/utils';

interface CategoryFilter {
  value: string;
  label: string;
  count: number;
}

interface PortfolioFiltersProps {
  categories: CategoryFilter[];
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
}

export const PortfolioFilters: React.FC<PortfolioFiltersProps> = ({ categories, activeCategory, onSelectCategory }) => {
  return (
    <div className="portfolio-theme mb-10 overflow-x-auto pb-4 -mx-4 px-4 md:mx-0 md:px-0 scrollbar-hide">
      <div className="flex items-center gap-2 w-max md:w-auto md:flex-wrap">
        {categories.map((cat) => {
          const isActive = activeCategory === cat.value;
          return (
            <button
              key={cat.value}
              onClick={() => onSelectCategory(cat.value)}
              className={cn(
                "font-manrope text-sm font-medium px-4 py-2 rounded-full transition-colors flex items-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-portfolio-accent",
                isActive 
                  ? "bg-portfolio-highlight text-portfolio-bg shadow-sm" 
                  : "bg-portfolio-surface/30 text-portfolio-highlight hover:bg-portfolio-surface/60"
              )}
            >
              <span>{cat.label}</span>
              <span className={cn(
                "text-[10px] px-1.5 py-0.5 rounded-md font-bold leading-none flex items-center justify-center",
                isActive 
                  ? "bg-black/10 text-portfolio-bg" 
                  : "bg-black/20 text-portfolio-highlight/70"
              )}>
                {cat.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
