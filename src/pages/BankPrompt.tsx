import { useState } from 'react';
import { PublicLayout } from '@/components/public/PublicLayout';
import { Link } from 'react-router-dom';
import { Search, Eye, ArrowLeft, Bot } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePrompts, usePromptCategories } from '@/hooks/usePrompts';
import { getPromptThumbnail } from '@/lib/promptThumbnail';
import { type AccessTier } from '@/lib/promptAccess';
import { MembershipBadge } from '@/components/ResourceAccessButton';

import { Lock } from 'lucide-react';

const BankPrompt = () => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('all');

  const { data: categories, isLoading: catLoading } = usePromptCategories();
  const { data: prompts, isLoading } = usePrompts(
    categoryFilter !== 'all' ? categoryFilter : undefined,
    search || undefined
  );

  // Collect unique tags
  const allTags = Array.from(new Set((prompts ?? []).flatMap(p => p.tags ?? [])));

  const filtered = (prompts ?? []).filter(p => {
    if (tagFilter !== 'all' && !(p.tags ?? []).includes(tagFilter)) return false;
    return true;
  });

  return (
    <PublicLayout>
      {/* Header */}
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
            <Link to="/">
              <Button variant="ghost" className="gap-2">
                <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
              </Button>
            </Link>
            <Link to="/claude-skills">
              <Button variant="outline" size="sm" className="gap-2">
                <Bot className="w-4 h-4" /> Claude Skills
              </Button>
            </Link>
          </div>
          <h1 className="text-2xl font-bold text-foreground">🧠 Bank Prompt <span className="text-muted-foreground font-normal text-lg">by pakhusnul.id</span></h1>
          <p className="text-muted-foreground mt-1 text-sm">Koleksi prompt siap pakai untuk berbagai kebutuhan</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Cari prompt..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {(categories ?? []).map(c => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={tagFilter} onValueChange={setTagFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {allTags.map(t => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Grid */}
        {isLoading || catLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-72 rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">Tidak ada prompt ditemukan.</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-6">
            {filtered.map(prompt => (
              <div key={prompt.id} className="portfolio-theme font-manrope flex flex-col h-full group bg-transparent">
                <div className="relative w-full aspect-[4/3] bg-portfolio-surface/20 rounded-xl overflow-hidden mb-5 shrink-0 border border-portfolio-surface/50 transition-colors group-hover:border-portfolio-accent/50 shadow-sm">
                  {(() => {
                    const tier = ((prompt as any).access_tier ?? 'public') as AccessTier;
                    return <MembershipBadge tier={tier} className="absolute top-2 right-2 z-10" />;
                  })()}

                  {(() => {
                    const thumb = getPromptThumbnail(prompt.image_url, prompt.prompt_categories?.name);
                    return thumb ? (
                      <img src={thumb} alt={prompt.title} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-portfolio-accent opacity-30 text-4xl">🧠</div>
                    );
                  })()}
                </div>

                <div className="flex flex-col flex-1 px-1">
                  {prompt.prompt_categories && (
                    <div className="flex items-center gap-2 mb-2.5 text-[10px] font-bold uppercase tracking-wider text-portfolio-accent">
                      <span>{prompt.prompt_categories.name}</span>
                    </div>
                  )}
                  
                  <h3 className="font-sora text-sm sm:text-base font-bold text-portfolio-highlight mb-3 line-clamp-2 group-hover:text-portfolio-accent transition-colors leading-tight">
                    {prompt.title}
                  </h3>
                  
                  <div className="mt-auto flex flex-col gap-3 pt-2 border-t border-portfolio-surface/30">
                    {(prompt.tags ?? []).length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {prompt.tags.map(tag => (
                          <span key={tag} className="text-[10px] px-2 py-1 rounded bg-portfolio-surface text-portfolio-highlight/90 font-medium">{tag}</span>
                        ))}
                      </div>
                    )}
                    <Link to={`/bank-prompt/${prompt.id}`} className="mt-2 w-full">
                      <Button variant="outline" size="sm" className="w-full gap-2 border-portfolio-surface/50 text-portfolio-highlight hover:bg-portfolio-surface hover:text-portfolio-accent">
                        <Eye className="w-4 h-4" /> View Details
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </PublicLayout>
  );
};

export default BankPrompt;
