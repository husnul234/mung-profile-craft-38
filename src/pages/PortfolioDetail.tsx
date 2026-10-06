import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { PublicLayout } from '@/components/public/PublicLayout';
import { ArrowLeft, ArrowUpRight, ImageIcon } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { Portfolio } from '@/hooks/usePortfolios';
import { Skeleton } from '@/components/ui/skeleton';
import ReactMarkdown from 'react-markdown';

export default function PortfolioDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  useTheme();

  const { data: project, isLoading, error } = useQuery({
    queryKey: ['portfolio', slug],
    queryFn: async (): Promise<Portfolio> => {
      // First try to fetch by slug
      const { data, error } = await supabase
        .from('portfolios')
        .select('*')
        .eq('slug', slug)
        .eq('is_active', true)
        .maybeSingle();
      
      if (data) return data as Portfolio;
      
      // If not found by slug, maybe slug is an ID (fallback)
      const { data: byIdData, error: idError } = await supabase
        .from('portfolios')
        .select('*')
        .eq('id', slug)
        .eq('is_active', true)
        .maybeSingle();
        
      if (byIdData) return byIdData as Portfolio;

      throw new Error('Project tidak ditemukan');
    },
    enabled: !!slug
  });

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="portfolio-theme min-h-screen bg-portfolio-bg text-portfolio-highlight pb-24">
          <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-20">
            <Skeleton className="w-32 h-6 mb-12 bg-portfolio-surface/50" />
            <Skeleton className="w-full h-12 mb-6 bg-portfolio-surface/50" />
            <Skeleton className="w-2/3 h-6 mb-12 bg-portfolio-surface/50" />
            <Skeleton className="w-full aspect-[2/1] bg-portfolio-surface/50 rounded-2xl" />
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (error || !project) {
    return (
      <PublicLayout>
        <div className="portfolio-theme min-h-screen bg-portfolio-bg text-portfolio-highlight flex flex-col items-center justify-center pt-20">
          <h1 className="text-3xl font-sora font-bold mb-4">Project tidak ditemukan</h1>
          <Link to="/portfolio" className="text-portfolio-accent hover:underline flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Portfolio
          </Link>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout hideMobileHeader>
      <div className="portfolio-theme min-h-screen bg-portfolio-bg text-portfolio-highlight pb-24">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-16">
          
          <Link 
            to="/portfolio"
            className="inline-flex items-center gap-2 text-portfolio-highlight/70 hover:text-portfolio-highlight mb-12 font-manrope transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Kembali ke karya</span>
          </Link>

          {/* Header */}
          <div className="flex flex-col md:flex-row gap-8 md:gap-16 items-start mb-20">
            <div className="flex-1">
              <h1 className="font-sora text-3xl sm:text-4xl md:text-5xl font-bold mb-6 text-portfolio-highlight leading-tight">
                {project.title}
              </h1>
              
              {project.description && (
                <p className="font-manrope text-lg sm:text-xl text-portfolio-highlight/80 mb-10 leading-relaxed">
                  {project.description}
                </p>
              )}

              <div className="flex flex-wrap gap-3 mb-12">
                <span className="text-xs px-3 py-1.5 rounded bg-portfolio-surface text-portfolio-highlight font-medium uppercase tracking-wider">
                  {project.type.replace('_', ' ')}
                </span>
                {project.tags.map((tag, idx) => (
                  <span key={idx} className="text-xs px-3 py-1.5 rounded border border-portfolio-surface text-portfolio-highlight/70 font-medium">
                    {tag}
                  </span>
                ))}
              </div>

              {/* Metadata */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 py-6 border-t border-portfolio-surface/30 font-manrope">
                {(project.client_name || project.role || project.timeline) ? (
                  <>
                    {project.client_name && (
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-portfolio-accent mb-2">Client</p>
                        <p className="text-sm font-semibold">{project.client_name}</p>
                      </div>
                    )}
                    {project.role && (
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-portfolio-accent mb-2">Role</p>
                        <p className="text-sm font-semibold">{project.role}</p>
                      </div>
                    )}
                    {project.timeline && (
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-portfolio-accent mb-2">Timeline</p>
                        <p className="text-sm font-semibold">{project.timeline}</p>
                      </div>
                    )}
                  </>
                ) : (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-portfolio-accent mb-2">Kategori</p>
                    <p className="text-sm font-semibold">{project.category}</p>
                  </div>
                )}
              </div>

              {project.url && (
                <div className="mt-8">
                  <a 
                    href={project.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-portfolio-accent text-portfolio-bg font-sora font-semibold hover:opacity-90 transition-opacity"
                  >
                    Visit Live Site <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              )}
            </div>

            {/* Hero Image */}
            <div className="w-full md:w-5/12 lg:w-1/2 rounded-2xl overflow-hidden bg-portfolio-surface/20 border border-portfolio-surface/50 aspect-square sm:aspect-[4/3] md:aspect-[3/4] lg:aspect-square flex-shrink-0">
              {project.image_url ? (
                <img 
                  src={project.image_url} 
                  alt={`Hero ${project.title}`} 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-portfolio-accent opacity-30">
                  <ImageIcon className="w-16 h-16" />
                </div>
              )}
            </div>
          </div>

          {/* Content / About */}
          {project.content && (
            <div className="max-w-[800px] mx-auto mb-24">
              <h2 className="text-2xl font-sora font-bold mb-8 text-center text-portfolio-accent">About the Project</h2>
              <div className="font-manrope text-base sm:text-lg leading-relaxed text-portfolio-highlight/80 space-y-4">
                <ReactMarkdown
                  components={{
                    h1: ({ children }) => <h1 className="text-3xl font-sora font-bold text-portfolio-highlight mt-8 mb-4">{children}</h1>,
                    h2: ({ children }) => <h2 className="text-2xl font-sora font-bold text-portfolio-highlight mt-6 mb-3">{children}</h2>,
                    h3: ({ children }) => <h3 className="text-xl font-sora font-semibold text-portfolio-accent mt-5 mb-2">{children}</h3>,
                    h4: ({ children }) => <h4 className="text-lg font-sora font-semibold text-portfolio-accent mt-4 mb-2">{children}</h4>,
                    p: ({ children }) => <p className="mb-4 leading-relaxed text-portfolio-highlight/80">{children}</p>,
                    strong: ({ children }) => <strong className="font-bold text-portfolio-highlight">{children}</strong>,
                    em: ({ children }) => <em className="italic text-portfolio-highlight/90">{children}</em>,
                    ul: ({ children }) => <ul className="list-disc list-outside pl-6 mb-4 space-y-1">{children}</ul>,
                    ol: ({ children }) => <ol className="list-decimal list-outside pl-6 mb-4 space-y-1">{children}</ol>,
                    li: ({ children }) => <li className="text-portfolio-highlight/80">{children}</li>,
                    code: ({ children }) => <code className="px-1.5 py-0.5 rounded bg-portfolio-surface text-portfolio-accent text-sm font-mono">{children}</code>,
                    pre: ({ children }) => <pre className="bg-portfolio-surface rounded-lg p-4 overflow-x-auto mb-4 text-sm">{children}</pre>,
                    blockquote: ({ children }) => <blockquote className="border-l-4 border-portfolio-accent pl-4 italic text-portfolio-highlight/60 mb-4">{children}</blockquote>,
                    hr: () => <hr className="border-portfolio-surface/50 my-6" />,
                    a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-portfolio-accent underline underline-offset-2 hover:opacity-80 transition-opacity">{children}</a>,
                  }}
                >
                  {project.content}
                </ReactMarkdown>
              </div>
            </div>
          )}

          {/* Gallery */}
          {project.gallery && project.gallery.length > 0 && (
            <div className="mb-20">
              <h2 className="text-2xl font-sora font-bold mb-12 text-center text-portfolio-accent">Gallery</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
                {project.gallery.map((imgUrl, idx) => (
                  <div key={idx} className="rounded-xl overflow-hidden bg-portfolio-surface/20 border border-portfolio-surface/50 aspect-video shadow-sm hover:border-portfolio-accent/30 transition-colors">
                    <img 
                      src={imgUrl} 
                      alt={`Screenshot ${idx + 1}`} 
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
          
        </div>
      </div>
    </PublicLayout>
  );
}
