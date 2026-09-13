import React from 'react';

interface PortfolioHeaderProps {
  totalItems: number;
  totalCategories: number;
  totalFeatured: number;
}

export const PortfolioHeader: React.FC<PortfolioHeaderProps> = ({ totalItems, totalCategories, totalFeatured }) => {
  return (
    <div className="portfolio-theme text-portfolio-highlight mb-10 pt-4">
      <h1 className="font-sora text-4xl font-bold mb-4 tracking-tight">Portfolio</h1>
      <p className="font-manrope text-lg opacity-80 max-w-2xl mb-8 leading-relaxed">
        Karya digital, AI tools, dan produk edukasi yang dibuat untuk klien dan pengguna.
      </p>
      
      <div className="flex flex-wrap gap-8 font-manrope text-sm font-medium border-t border-portfolio-surface/10 dark:border-portfolio-surface/30 pt-6">
        <div className="flex flex-col gap-1">
          <span className="text-3xl font-sora font-bold">{totalItems}</span>
          <span className="text-portfolio-accent uppercase tracking-wider text-xs font-bold">Karya Aktif</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-3xl font-sora font-bold">{totalCategories}</span>
          <span className="text-portfolio-accent uppercase tracking-wider text-xs font-bold">Kategori</span>
        </div>
        {totalFeatured > 0 && (
          <div className="flex flex-col gap-1">
            <span className="text-3xl font-sora font-bold">{totalFeatured}</span>
            <span className="text-portfolio-accent uppercase tracking-wider text-xs font-bold">Unggulan</span>
          </div>
        )}
      </div>
    </div>
  );
};
