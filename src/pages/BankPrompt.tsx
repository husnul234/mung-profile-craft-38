import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye, ArrowLeft, Bot } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePrompts, usePromptCategories } from '@/hooks/usePrompts';
import { getPromptThumbnail } from '@/lib/promptThumbnail';
import { ACCESS_TIER_BADGE_CLASS, ACCESS_TIER_LABELS } from '@/lib/promptAccess';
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
    <div className="min-h-screen bg-background">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-72 rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">Tidak ada prompt ditemukan.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(prompt => (
              <div key={prompt.id} className="rounded-xl border bg-card overflow-hidden flex flex-col group hover:shadow-lg transition-shadow relative">
                {(() => {
                  const tier = (prompt as any).access_tier ?? 'public';
                  return (
                    <Badge variant="outline" className={`absolute top-2 right-2 z-10 gap-1 ${ACCESS_TIER_BADGE_CLASS[tier as keyof typeof ACCESS_TIER_BADGE_CLASS]}`}>
                      {tier !== 'public' && <Lock className="w-3 h-3" />}
                      {ACCESS_TIER_LABELS[tier as keyof typeof ACCESS_TIER_LABELS]}
                    </Badge>
                  );
                })()}
                {(() => {
                  const thumb = getPromptThumbnail(prompt.image_url, prompt.prompt_categories?.name);
                  return thumb ? (
                    <img src={thumb} alt={prompt.title} loading="lazy" className="w-full h-44 object-cover" />
                  ) : (
                    <div className="w-full h-44 bg-muted flex items-center justify-center text-4xl">🧠</div>
                  );
                })()}
                <div className="p-4 flex flex-col flex-1 gap-2">
                  {prompt.prompt_categories && (
                    <Badge variant="secondary" className="w-fit bg-purple-600/20 text-purple-400 border-purple-500/30">
                      {prompt.prompt_categories.name}
                    </Badge>
                  )}
                  <h3 className="font-semibold text-foreground line-clamp-2">{prompt.title}</h3>
                  {(prompt.tags ?? []).length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-auto">
                      {prompt.tags.map(tag => (
                        <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                      ))}
                    </div>
                  )}
                  <Link to={`/bank-prompt/${prompt.id}`} className="mt-2">
                    <Button variant="default" size="sm" className="w-full gap-2">
                      <Eye className="w-4 h-4" /> View Details
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default BankPrompt;
