import React from 'react';
import { Portfolio } from '@/hooks/usePortfolios';
import { ImageIcon, ArrowUpRight } from 'lucide-react';
import { useAnalytics } from '@/hooks/useAnalytics';

const typeLabels: Record<string, string> = {
  website: 'Website',
  web_app: 'Web App',
  custom_gpt: 'Custom GPT',
  custom_gem: 'Custom Gem',
  other: 'Lainnya',
};

export const RegularProjectCard: React.FC<{ project: Portfolio }> = ({ project }) => {
  const { trackClick } = useAnalytics();
  
  const handleClick = () => {
    if (project.url) {
      trackClick(project.url, 'portfolio_regular');
    }
  };

  const CardContent = (
    <div className="portfolio-theme font-manrope flex flex-col h-full group bg-transparent">
      <div className="relative w-full aspect-[4/3] bg-portfolio-surface/20 rounded-xl overflow-hidden mb-5 shrink-0 border border-portfolio-surface/50 transition-colors group-hover:border-portfolio-accent/50 shadow-sm">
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
            <ImageIcon className="w-10 h-10" />
          </div>
        )}
      </div>
      
      <div className="flex flex-col flex-1 px-1">
        <div className="flex items-center gap-2 mb-2.5 text-[10px] font-bold uppercase tracking-wider text-portfolio-accent">
          <span>{typeLabels[project.type] || project.type}</span>
          <span className="opacity-50">•</span>
          <span>{project.category}</span>
        </div>
        
        <h3 className="font-sora font-semibold text-portfolio-highlight mb-3 text-sm sm:text-base line-clamp-2 group-hover:text-portfolio-accent transition-colors leading-tight">
          {project.title}
        </h3>
        
        {project.description && (
          <p className="text-portfolio-highlight/70 text-sm mb-5 line-clamp-2 leading-relaxed">
            {project.description}
          </p>
        )}
        
        <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-portfolio-surface/30">
          <div className="flex flex-wrap gap-2 mt-3">
            {project.tags.slice(0, 2).map((tag, idx) => (
              <span key={idx} className="text-[10px] px-2 py-1 rounded bg-portfolio-surface text-portfolio-highlight/90 font-medium">
                {tag}
              </span>
            ))}
            {project.tags.length > 2 && (
              <span className="text-[10px] text-portfolio-accent font-medium py-1">+{project.tags.length - 2}</span>
            )}
          </div>
          
          {project.url && (
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-portfolio-surface text-portfolio-highlight group-hover:bg-portfolio-accent group-hover:text-portfolio-bg transition-colors shrink-0 mt-3 min-h-[44px] min-w-[44px]">
              <ArrowUpRight className="w-4 h-4" />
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
