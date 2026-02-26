import { useState } from 'react';
import { ArrowLeft, ExternalLink, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { usePortfolios, Portfolio as PortfolioItem } from '@/hooks/usePortfolios';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useTheme } from '@/hooks/useTheme';
import { Footer } from '@/components/Footer';

const CATEGORIES = [
  { value: 'all', label: 'Semua' },
  { value: 'client', label: 'Client Work' },
  { value: 'paid', label: 'Paid Product' },
  { value: 'free', label: 'Free' },
  { value: 'personal', label: 'Personal' },
];

const categoryColors: Record<string, string> = {
  client: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  paid: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
  free: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
  personal: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
};

const typeLabels: Record<string, string> = {
  website: 'Website',
  web_app: 'Web App',
  custom_gpt: 'Custom GPT',
  custom_gem: 'Custom Gem',
  other: 'Lainnya',
};

export default function Portfolio() {
  const navigate = useNavigate();
  const { data: items, isLoading } = usePortfolios();
  const { trackClick } = useAnalytics();
  const [activeCategory, setActiveCategory] = useState('all');
  useTheme();

  const activeItems = items?.filter(i => i.is_active) || [];
  const filtered = activeCategory === 'all'
    ? activeItems
    : activeItems.filter(i => i.category === activeCategory);

  // Featured items first
  const sorted = [...filtered].sort((a, b) => {
    if (a.is_featured && !b.is_featured) return -1;
    if (!a.is_featured && b.is_featured) return 1;
    return a.order_index - b.order_index;
  });

  const getCategoryLabel = (val: string) => CATEGORIES.find(c => c.value === val)?.label || val;

  return (
    <div className="min-h-screen text-foreground">
      <div className="max-w-2xl mx-auto p-4 pt-6 pb-8">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>

        <div className="mb-6">
          <h1 className="text-2xl font-bold">Portfolio</h1>
          <p className="text-sm text-muted-foreground mt-1">Hasil nyata dari kolaborasi dengan klien, produk digital yang sudah digunakan ratusan pengguna, dan tools AI yang mempercepat produktivitas.</p>
        </div>

        <Tabs value={activeCategory} onValueChange={setActiveCategory} className="mb-6">
          <TabsList className="w-full flex flex-wrap h-auto gap-1 bg-muted/50 p-1">
            {CATEGORIES.map(c => (
              <TabsTrigger key={c.value} value={c.value} className="text-xs flex-1 min-w-fit">
                {c.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-48 rounded-xl" />)}
          </div>
        ) : sorted.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-12">Karya untuk kategori ini segera hadir.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {sorted.map(item => (
              <div
                key={item.id}
                className={`group border rounded-xl overflow-hidden bg-card hover:shadow-md transition-shadow ${item.is_featured ? 'ring-2 ring-primary/30' : ''}`}
              >
                {item.image_url ? (
                  <div className="aspect-video bg-muted overflow-hidden">
                    <img src={item.image_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
                  </div>
                ) : (
                  <div className="aspect-video bg-muted flex items-center justify-center">
                    <span className="text-3xl text-muted-foreground/30">📁</span>
                  </div>
                )}
                <div className="p-3 space-y-2">
                  <div className="flex items-start gap-2">
                    {item.is_featured && <Star className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0 mt-0.5" />}
                    <h3 className="text-sm font-semibold leading-tight">{item.title}</h3>
                  </div>
                  {item.description && <p className="text-xs text-muted-foreground line-clamp-2">{item.description}</p>}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${categoryColors[item.category] || ''}`}>
                      {getCategoryLabel(item.category)}
                    </span>
                    <Badge variant="outline" className="text-[10px] h-5">{typeLabels[item.type] || item.type}</Badge>
                    {item.tags?.slice(0, 2).map(tag => (
                      <Badge key={tag} variant="secondary" className="text-[10px] h-5">{tag}</Badge>
                    ))}
                  </div>
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackClick('portfolio', 'outbound', item.id, item.title)}
                      className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-1"
                    >
                      Lihat Project <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
