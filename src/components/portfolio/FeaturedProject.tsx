import React from 'react';
import { Portfolio } from '@/hooks/usePortfolios';
import { ImageIcon, ArrowRight } from 'lucide-react';
import { useAnalytics } from '@/hooks/useAnalytics';

const typeLabels: Record<string, string> = {
  website: 'Website',
  web_app: 'Web App',
  custom_gpt: 'Custom GPT',
  custom_gem: 'Custom Gem',
  other: 'Lainnya',
};

export const FeaturedProject: React.FC<{ project: Portfolio; isSecondary?: boolean }> = ({ project, isSecondary }) => {
  const { trackClick } = useAnalytics();
  
  const handleClick = () => {
    if (project.url) {
      trackClick(project.url, 'portfolio_featured');
    }
  };

  const CardContent = (
    <div className="portfolio-theme font-manrope flex flex-col group h-full bg-portfolio-surface/30 border border-portfolio-surface rounded-xl overflow-hidden transition-all duration-300 hover:border-portfolio-accent/50 shadow-sm">
      <div className={`relative bg-portfolio-bg w-full ${isSecondary ? 'aspect-[4/3]' : 'aspect-video lg:aspect-[16/10]'} overflow-hidden shrink-0`}>
        {project.image_url ? (
          <img 
            src={project.image_url} 
            alt={`Tangkapan layar proyek ${project.title}`} 
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-portfolio-accent opacity-30">
            <ImageIcon className="w-12 h-12" />
          </div>
        )}
      </div>
      
      <div className={`flex flex-col justify-center p-5 ${isSecondary ? 'md:p-6' : 'md:p-8 lg:p-10'} flex-1`}>
        <div className="flex items-center gap-2 mb-3 text-xs font-bold uppercase tracking-wider text-portfolio-accent">
          <span>{typeLabels[project.type] || project.type}</span>
          <span className="opacity-50">•</span>
          <span>{project.category}</span>
        </div>
        
        <h3 className={`font-sora font-bold text-portfolio-highlight mb-4 ${isSecondary ? 'text-xl' : 'text-2xl lg:text-4xl'} line-clamp-2 leading-tight`}>
          {project.title}
        </h3>
        
        {project.description && (
          <p className={`text-portfolio-highlight/70 mb-6 line-clamp-3 leading-relaxed ${isSecondary ? 'text-sm' : 'text-sm md:text-base'}`}>
            {project.description}
          </p>
        )}
        
        <div className="mt-auto flex flex-wrap gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {project.tags.slice(0, isSecondary ? 2 : 3).map((tag, idx) => (
              <span key={idx} className="text-[10px] sm:text-xs px-2.5 py-1 rounded-md bg-portfolio-surface text-portfolio-highlight font-medium">
                {tag}
              </span>
            ))}
            {project.tags.length > (isSecondary ? 2 : 3) && (
              <span className="text-[10px] sm:text-xs px-2 py-1 text-portfolio-accent font-medium">+{project.tags.length - (isSecondary ? 2 : 3)}</span>
            )}
          </div>
          
          {project.url && (
            <div className="flex items-center gap-1.5 text-sm font-bold text-portfolio-highlight group-hover:text-portfolio-accent transition-colors mt-2 sm:mt-0 min-h-[44px] min-w-[44px]">
              <span className={isSecondary ? "hidden xl:inline" : "hidden sm:inline"}>Lihat Project</span>
              <span className={isSecondary ? "xl:hidden" : "sm:hidden"}>Buka</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (project.url) {
    return (
      <a 
        href={project.url} 
        target="_blank" 
        rel="noopener noreferrer" 
        onClick={handleClick}
        className="block h-full group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-portfolio-accent rounded-xl"
        aria-label={`Lihat project ${project.title}`}
      >
        {CardContent}
      </a>
    );
  }

  return <div className="h-full">{CardContent}</div>;
};
