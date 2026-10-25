import { useState, useMemo } from 'react';
import { PublicLayout } from '@/components/public/PublicLayout';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import { usePortfolios } from '@/hooks/usePortfolios';
import { useTheme } from '@/hooks/useTheme';

import { PortfolioHeader } from '@/components/portfolio/PortfolioHeader';
import { PortfolioFilters } from '@/components/portfolio/PortfolioFilters';
import { FeaturedProject } from '@/components/portfolio/FeaturedProject';
import { RegularProjectCard } from '@/components/portfolio/RegularProjectCard';

const CATEGORIES = [
  { value: 'all', label: 'Semua' },
  { value: 'client', label: 'Client Work' },
  { value: 'paid', label: 'Paid Product' },
  { value: 'free', label: 'Free' },
  { value: 'personal', label: 'Personal' },
];

export default function Portfolio() {
  const navigate = useNavigate();
  const { data: items, isLoading } = usePortfolios();
  const [activeCategory, setActiveCategory] = useState('all');
  useTheme();

  const activeItems = useMemo(() => items?.filter(i => i.is_active) || [], [items]);

  // Compute stats
  const stats = useMemo(() => {
    const categories = new Set(activeItems.map(i => i.category));
    const featured = activeItems.filter(i => i.is_featured).length;
    return {
      total: activeItems.length,
      categories: categories.size,
      featured
    };
  }, [activeItems]);

  // Compute filter counts
  const categoryFilters = useMemo(() => {
    return CATEGORIES.map(cat => {
      const count = cat.value === 'all' 
        ? activeItems.length 
        : activeItems.filter(i => i.category === cat.value).length;
      return { ...cat, count };
    });
  }, [activeItems]);

  // Filter items based on active category
  const filteredItems = useMemo(() => {
    let filtered = activeItems;
    if (activeCategory !== 'all') {
      filtered = activeItems.filter(i => i.category === activeCategory);
    }
    // Always sort by order_index with secondary sort on created_at
    return [...filtered].sort((a, b) => {
      if (a.order_index !== b.order_index) {
        return a.order_index - b.order_index;
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [activeItems, activeCategory]);

  // Separate featured and regular when category is 'all'
  const { featuredItems, regularItems } = useMemo(() => {
    if (activeCategory !== 'all') {
      return { featuredItems: [], regularItems: filteredItems };
    }
    
    const featured = filteredItems.filter(i => i.is_featured);
    const regular = filteredItems.filter(i => !i.is_featured);
    return { featuredItems: featured, regularItems: regular };
  }, [filteredItems, activeCategory]);

  return (
    <PublicLayout hideMobileHeader>
      <div className="portfolio-theme min-h-screen bg-portfolio-bg text-portfolio-highlight pb-24">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-12">
          
          <button 
            onClick={() => navigate('/')}
            className="md:hidden flex items-center gap-2 text-portfolio-highlight/70 hover:text-portfolio-highlight mb-8 font-manrope transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Kembali</span>
          </button>

          <PortfolioHeader 
            totalItems={stats.total}
            totalCategories={stats.categories}
            totalFeatured={stats.featured}
          />

          <PortfolioFilters 
            categories={categoryFilters}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
          />

          {isLoading ? (
            <div className="space-y-12 animate-pulse">
              <Skeleton className="w-full aspect-[2/1] rounded-xl bg-portfolio-surface/50" />
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-8">
                <Skeleton className="w-full aspect-[4/3] rounded-xl bg-portfolio-surface/50" />
                <Skeleton className="w-full aspect-[4/3] rounded-xl bg-portfolio-surface/50" />
                <Skeleton className="w-full aspect-[4/3] rounded-xl bg-portfolio-surface/50 hidden md:block" />
              </div>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-32 font-manrope">
              <p className="text-portfolio-accent text-lg mb-2">Belum ada karya di kategori ini.</p>
              <p className="text-portfolio-highlight/50 text-sm">Coba pilih kategori lain atau periksa kembali nanti.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-16 md:gap-24">
              
              {/* Featured Section (hanya di 'Semua') */}
              {featuredItems.length > 0 && (
                <div>
                  <h2 className="text-xs font-bold tracking-widest text-portfolio-accent uppercase mb-6 flex items-center gap-4">
                    Karya Unggulan
                    <span className="h-px bg-portfolio-surface flex-1 opacity-50"></span>
                  </h2>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Primary Featured */}
                    <div className="lg:col-span-7 xl:col-span-8">
                      <FeaturedProject project={featuredItems[0]} />
                    </div>
                    
                    {/* Secondary Featured */}
                    {featuredItems.length > 1 && (
                      <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-8">
                        {featuredItems.slice(1, 2).map(project => (
                          <FeaturedProject key={project.id} project={project} isSecondary />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Regular Grid */}
              {regularItems.length > 0 && (
                <div>
                  <h2 className="text-xs font-bold tracking-widest text-portfolio-accent uppercase mb-8 flex items-center gap-4">
                    Semua Karya
                    <span className="h-px bg-portfolio-surface flex-1 opacity-50"></span>
                  </h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-x-8 lg:gap-x-12 gap-y-8 md:gap-y-12">
                    {regularItems.map((project, index) => (
                      <div key={project.id}>
                        <RegularProjectCard project={project} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          
        </div>
      </div>
    </PublicLayout>
  );
}
