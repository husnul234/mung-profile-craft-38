import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useWhatsNew, WhatsNewItem, WhatsNewType } from '@/hooks/useWhatsNew';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { canAccessTier } from '@/lib/promptAccess';
import {
  Sparkles,
  Zap,
  BookOpen,
  Bot,
  Video,
  GraduationCap,
  ArrowRight,
  Lock,
  CheckCircle2,
  Clock,
  ExternalLink,
} from 'lucide-react';

function formatRelativeTime(dateString: string): string {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '-';

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    const timeStr = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';

    if (diffHours < 1) {
      const diffMins = Math.max(1, Math.floor(diffMs / (1000 * 60)));
      return `${diffMins} menit lalu`;
    }
    if (diffDays === 0 && date.getDate() === now.getDate()) {
      return `Hari ini, ${timeStr}`;
    }
    if (diffDays === 1 || (diffDays === 0 && date.getDate() !== now.getDate())) {
      return `Kemarin, ${timeStr}`;
    }
    if (diffDays < 7) {
      return `${diffDays} hari lalu`;
    }
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  } catch {
    return '-';
  }
}

const TIER_BADGE_STYLE: Record<string, { label: string; className: string }> = {
  public: { label: 'PUBLIK', className: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/30' },
  free: { label: 'FREE', className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  premium: { label: 'PREMIUM', className: 'bg-blue-500/15 text-blue-400 border-blue-500/30' },
  vip: { label: 'VIP', className: 'bg-amber-500/15 text-amber-500 border-amber-500/30' },
};

export function WhatsNewSection() {
  const { data: items = [], isLoading } = useWhatsNew();
  const { user, profile } = useMemberAuth();
  const [filter, setFilter] = useState<'all' | WhatsNewType>('all');

  const userTier = profile?.tier || 'free';
  const isApproved = !!profile?.is_approved;

  const filteredItems = useMemo(() => {
    if (filter === 'all') return items.slice(0, 10);
    return items.filter(item => item.type === filter).slice(0, 10);
  }, [items, filter]);

  const typeConfig: Record<WhatsNewType, { icon: React.ElementType; color: string; label: string }> = {
    prompt: { icon: BookOpen, color: 'text-sky-400 bg-sky-500/10 border-sky-500/20', label: 'Bank Prompt' },
    ai_skill: { icon: Bot, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20', label: 'AI Skill' },
    tutorial: { icon: Video, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', label: 'Tutorial' },
    course: { icon: GraduationCap, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', label: 'Kursus' },
    tool: { icon: Sparkles, color: 'text-rose-400 bg-rose-500/10 border-rose-500/20', label: 'Tool' },
  };

  return (
    <Card className="border border-border/70 shadow-sm overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </span>
              <CardTitle className="text-xl font-bold tracking-tight">What&apos;s New</CardTitle>
              <Badge variant="secondary" className="text-xs font-normal">
                {items.length} Update Terbaru
              </Badge>
            </div>
            <CardDescription className="text-xs sm:text-sm">
              Update materi, Bank Prompt, dan AI Skills terbaru dari admin & generate otomatis harian (cron job).
            </CardDescription>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <Button
              size="sm"
              variant={filter === 'all' ? 'default' : 'outline'}
              className="text-xs h-7 px-3"
              onClick={() => setFilter('all')}
            >
              Semua
            </Button>
            <Button
              size="sm"
              variant={filter === 'prompt' ? 'default' : 'outline'}
              className="text-xs h-7 px-2.5"
              onClick={() => setFilter('prompt')}
            >
              <BookOpen className="w-3 h-3 mr-1" /> Prompt
            </Button>
            <Button
              size="sm"
              variant={filter === 'ai_skill' ? 'default' : 'outline'}
              className="text-xs h-7 px-2.5"
              onClick={() => setFilter('ai_skill')}
            >
              <Bot className="w-3 h-3 mr-1" /> AI Skills
            </Button>
            <Button
              size="sm"
              variant={filter === 'tutorial' ? 'default' : 'outline'}
              className="text-xs h-7 px-2.5"
              onClick={() => setFilter('tutorial')}
            >
              <Video className="w-3 h-3 mr-1" /> Tutorial
            </Button>
            <Button
              size="sm"
              variant={filter === 'course' ? 'default' : 'outline'}
              className="text-xs h-7 px-2.5"
              onClick={() => setFilter('course')}
            >
              <GraduationCap className="w-3 h-3 mr-1" /> Kursus
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="border rounded-xl p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <Skeleton className="h-5 w-24" />
                  <Skeleton className="h-5 w-16" />
                </div>
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground border rounded-lg border-dashed">
            Belum ada update untuk kategori ini.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {filteredItems.map((item) => {
              const cfg = typeConfig[item.type] || typeConfig.prompt;
              const IconComponent = cfg.icon;
              const hasAccess = canAccessTier(item.accessTier, !!user, userTier, isApproved);
              const tierInfo = TIER_BADGE_STYLE[item.accessTier] || TIER_BADGE_STYLE.free;

              return (
                <Link
                  key={`${item.type}-${item.id}`}
                  to={item.targetUrl}
                  className="group relative flex flex-col justify-between rounded-xl border border-border/60 bg-card/60 p-4 hover:bg-accent/40 hover:border-primary/40 transition-all duration-200"
                >
                  <div className="space-y-2.5">
                    {/* Top row: Type, Cron/Admin source, Tier, and Date */}
                    <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {/* Type pill */}
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-medium border text-[11px] ${cfg.color}`}>
                          <IconComponent className="w-3 h-3" />
                          {item.typeLabel}
                        </span>

                        {/* Source badge: Cron Job vs Admin */}
                        {item.isAutoGenerated ? (
                          <Badge
                            variant="outline"
                            className="bg-purple-500/10 text-purple-400 border-purple-500/25 gap-1 text-[10px] px-1.5 py-0 font-normal"
                            title="Dibuat otomatis oleh Cron Job AI"
                          >
                            <Zap className="w-2.5 h-2.5" /> Cron Job
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="bg-zinc-800 text-zinc-400 border-zinc-700/60 gap-1 text-[10px] px-1.5 py-0 font-normal"
                          >
                            <Sparkles className="w-2.5 h-2.5 text-amber-400" /> Admin
                          </Badge>
                        )}

                        {/* Access Tier badge */}
                        <Badge
                          variant="outline"
                          className={`${tierInfo.className} text-[10px] px-1.5 py-0 font-semibold`}
                        >
                          {tierInfo.label}
                        </Badge>
                      </div>

                      {/* Time */}
                      <span className="text-[11px] text-muted-foreground flex items-center gap-1 shrink-0">
                        <Clock className="w-3 h-3 text-muted-foreground/70" />
                        {formatRelativeTime(item.createdAt)}
                      </span>
                    </div>

                    {/* Middle: Title & Description */}
                    <div>
                      <h4 className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors line-clamp-1">
                        {item.title}
                      </h4>
                      {item.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Bottom: Access status & direct shortcut link */}
                  <div className="mt-3 pt-2.5 border-t border-border/40 flex items-center justify-between text-xs">
                    {hasAccess ? (
                      <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Akses Terbuka
                      </span>
                    ) : (
                      <span className="text-[11px] text-amber-400 flex items-center gap-1 font-medium">
                        <Lock className="w-3.5 h-3.5" /> Perlu {tierInfo.label}
                      </span>
                    )}

                    <span className="text-xs font-medium text-primary flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Buka <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Footer shortcuts to main pages */}
        <div className="mt-4 pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>Akses cepat seluruh katalog:</span>
          <div className="flex items-center gap-3">
            <Link to="/bank-prompt" className="hover:text-primary transition-colors inline-flex items-center gap-1">
              Bank Prompt <ExternalLink className="w-3 h-3" />
            </Link>
            <span>•</span>
            <Link to="/ai-skills" className="hover:text-primary transition-colors inline-flex items-center gap-1">
              AI Skills <ExternalLink className="w-3 h-3" />
            </Link>
            <span>•</span>
            <Link to="/tutorials" className="hover:text-primary transition-colors inline-flex items-center gap-1">
              Tutorial <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
