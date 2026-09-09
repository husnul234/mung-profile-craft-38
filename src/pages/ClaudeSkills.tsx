import { useState } from 'react';
import { PublicLayout } from '@/components/public/PublicLayout';
import { Link } from 'react-router-dom';
import { Search, Eye, ArrowLeft, BookOpen } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useClaudeSkills } from '@/hooks/useClaudeSkills';
import { usePromptCategories } from '@/hooks/usePrompts';

const ClaudeSkills = () => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const { data: categories, isLoading: catLoading } = usePromptCategories();
  const { data: skills, isLoading } = useClaudeSkills(
    categoryFilter !== 'all' ? categoryFilter : undefined,
    search || undefined
  );

  return (
    <PublicLayout>
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
            <Link to="/">
              <Button variant="ghost" className="gap-2">
                <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
              </Button>
            </Link>
            <Link to="/bank-prompt">
              <Button variant="outline" size="sm" className="gap-2">
                <BookOpen className="w-4 h-4" /> Bank Prompt
              </Button>
            </Link>
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            🤖 Claude Skills <span className="text-muted-foreground font-normal text-lg">by pakhusnul.id</span>
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Instruksi sistem siap pakai — tempel sebagai System Prompt di Claude, Gemini, atau AI tool favoritmu
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Cari skill..."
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
        </div>

        {isLoading || catLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-72 rounded-xl" />
            ))}
          </div>
        ) : !skills || skills.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">Belum ada Claude Skill tersedia.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
            {skills.map(skill => (
              <div key={skill.id} className="rounded-xl border bg-card overflow-hidden flex flex-col group hover:shadow-lg transition-shadow">
                {skill.image_url ? (
                  <img src={skill.image_url} alt={skill.title} loading="lazy" className="w-full h-44 object-cover" />
                ) : (
                  <div className="w-full h-44 bg-gradient-to-br from-blue-600/40 via-purple-600/40 to-fuchsia-600/40 flex items-center justify-center text-5xl">
                    🤖
                  </div>
                )}
                <div className="p-4 flex flex-col flex-1 gap-2">
                  {skill.prompt_categories && (
                    <Badge variant="secondary" className="w-fit bg-purple-600/20 text-purple-400 border-purple-500/30">
                      {skill.prompt_categories.name}
                    </Badge>
                  )}
                  <h3 className="font-semibold text-foreground line-clamp-2">{skill.title}</h3>
                  {skill.use_case && (
                    <p className="text-xs text-muted-foreground line-clamp-2">{skill.use_case}</p>
                  )}
                  {(skill.tags ?? []).length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-auto">
                      {skill.tags.slice(0, 4).map(tag => (
                        <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                      ))}
                    </div>
                  )}
                  <Link to={`/claude-skill/${skill.id}`} className="mt-2">
                    <Button variant="default" size="sm" className="w-full gap-2">
                      <Eye className="w-4 h-4" /> Lihat Skill
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </PublicLayout>
  );
};

export default ClaudeSkills;
