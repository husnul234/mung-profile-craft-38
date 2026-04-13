import React, { useState } from 'react';
import { MemberLayout } from '@/components/member/MemberLayout';
import { useMemberBonuses, MemberBonus } from '@/hooks/useMemberBonuses';
import { useMyBonusBundles } from '@/hooks/useBonusBundles';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { useProfile } from '@/hooks/useProfile';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { TierBadge } from '@/components/member/TierBadge';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Gift, Lock, ExternalLink, Copy, Tag, Package, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { BonusTextContent } from '@/hooks/useBonusTextContents';

type MemberTier = 'free' | 'premium' | 'vip';

const tierGte = (userTier: string, requiredTier: string) => {
  if (requiredTier === 'free') return true;
  if (requiredTier === 'premium') return userTier === 'premium' || userTier === 'vip';
  if (requiredTier === 'vip') return userTier === 'vip';
  return false;
};

const MemberBonusPage = () => {
  const { bonusesQuery } = useMemberBonuses();
  const { profile } = useMemberAuth();
  const { data: profileConfig } = useProfile();
  const { toast } = useToast();
  const myBundlesQuery = useMyBonusBundles();
  const [lockedDialog, setLockedDialog] = useState<{ open: boolean; tier: string }>({ open: false, tier: '' });
  const [expandedTexts, setExpandedTexts] = useState<Set<string>>(new Set());

  const userTier = (profile?.tier || 'free') as MemberTier;
  const bonuses = bonusesQuery.data || [];
  const myBundles = myBundlesQuery.data || [];

  // Fetch all bonus text contents for global bonuses and bundle items
  const allBonusIds = [
    ...bonuses.map(b => b.id),
    ...myBundles.flatMap((bundle: any) => (bundle.items || []).map((i: any) => i.id)),
  ];

  const textsQuery = useQuery({
    queryKey: ['member-bonus-texts', allBonusIds.join(',')],
    enabled: allBonusIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bonus_text_contents' as any)
        .select('*')
        .in('bonus_id', allBonusIds)
        .order('order_index');
      if (error) throw error;
      return data as unknown as BonusTextContent[];
    },
  });

  const textsByBonusId = (textsQuery.data || []).reduce((acc, t) => {
    if (!acc[t.bonus_id]) acc[t.bonus_id] = [];
    acc[t.bonus_id].push(t);
    return acc;
  }, {} as Record<string, BonusTextContent[]>);

  const toggleExpand = (id: string) => {
    setExpandedTexts(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const whatsappLink = profileConfig?.whatsapp
    ? `https://wa.me/${profileConfig.whatsapp.replace(/[^0-9]/g, '')}?text=Halo%20admin,%20saya%20ingin%20upgrade%20membership%20saya.`
    : null;

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({ title: 'Kode diskon disalin!', description: code });
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Disalin!', description: label });
  };

  const renderBonusTexts = (bonusId: string, hasAccess: boolean) => {
    const texts = textsByBonusId[bonusId];
    if (!texts || texts.length === 0 || !hasAccess) return null;
    const isExpanded = expandedTexts.has(bonusId);
    return (
      <div className="space-y-1.5 pt-1">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-between text-xs h-7 px-2"
          onClick={() => toggleExpand(bonusId)}
        >
          <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> {texts.length} Teks Bonus</span>
          {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </Button>
        {isExpanded && texts.map(t => (
          <div key={t.id} className="border rounded-lg p-2.5 space-y-1 bg-muted/30">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-medium">{t.title}</p>
              <Button variant="outline" size="sm" className="h-6 px-2 text-[10px] shrink-0" onClick={() => copyText(t.content, t.title)}>
                <Copy className="w-3 h-3 mr-1" /> Copy
              </Button>
            </div>
            <p className="text-xs text-muted-foreground whitespace-pre-wrap line-clamp-4">{t.content}</p>
          </div>
        ))}
      </div>
    );
  };

  const renderBonusCard = (bonus: MemberBonus) => {
    const hasAccess = tierGte(userTier, bonus.min_tier);
    const isFree = bonus.discount_percent === 100;
    const link = bonus.custom_link || bonus.original_link || '#';

    return (
      <div key={bonus.id} className={`relative rounded-xl border bg-card overflow-hidden transition-all ${hasAccess ? 'shadow-sm hover:shadow-md' : 'opacity-70'}`}>
        {bonus.image_url && (
          <div className="aspect-video w-full overflow-hidden bg-muted">
            <img src={bonus.image_url} alt={bonus.title} className={`w-full h-full object-cover ${!hasAccess ? 'blur-sm' : ''}`} />
          </div>
        )}
        <div className="absolute top-2 right-2 flex gap-1">
          {isFree ? <Badge className="bg-emerald-500 text-white border-0">GRATIS</Badge> : <Badge className="bg-amber-500 text-white border-0">Diskon {bonus.discount_percent}%</Badge>}
        </div>
        <div className="absolute top-2 left-2"><TierBadge tier={bonus.min_tier as MemberTier} /></div>
        <div className="p-4 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-foreground line-clamp-2">{bonus.title}</h3>
            <Badge variant="outline" className="text-[10px] shrink-0">{bonus.source_type === 'product' ? 'Produk' : 'App'}</Badge>
          </div>
          {bonus.description && <p className="text-sm text-muted-foreground line-clamp-2">{bonus.description}</p>}
          {bonus.price != null && bonus.price > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <span className="line-through text-muted-foreground">Rp {bonus.price.toLocaleString('id-ID')}</span>
              {isFree ? <span className="font-bold text-emerald-600">GRATIS</span> : <span className="font-bold text-primary">Rp {Math.round(bonus.price * (1 - bonus.discount_percent / 100)).toLocaleString('id-ID')}</span>}
            </div>
          )}
          {hasAccess ? (
            <div className="flex flex-col gap-2 pt-1">
              {bonus.discount_code && (
                <Button variant="outline" size="sm" className="w-full justify-between" onClick={() => copyCode(bonus.discount_code!)}>
                  <span className="flex items-center gap-1"><Tag className="w-3 h-3" />Kode: <span className="font-mono font-bold">{bonus.discount_code}</span></span>
                  <Copy className="w-3 h-3" />
                </Button>
              )}
              <Button size="sm" className="w-full" asChild>
                <a href={link} target="_blank" rel="noopener noreferrer"><ExternalLink className="w-3 h-3 mr-1" />{isFree ? 'Akses Gratis' : 'Beli dengan Diskon'}</a>
              </Button>
              {renderBonusTexts(bonus.id, true)}
            </div>
          ) : (
            <Button variant="secondary" size="sm" className="w-full" onClick={() => setLockedDialog({ open: true, tier: bonus.min_tier })}>
              <Lock className="w-3 h-3 mr-1" />Khusus {bonus.min_tier.toUpperCase()}
            </Button>
          )}
        </div>
      </div>
    );
  };

  const renderBundleItemCard = (item: any) => {
    const isFree = item.discount_percent === 100;
    const link = item.custom_link || item.original_link || '#';

    return (
      <div key={item.id} className="relative rounded-xl border bg-card overflow-hidden shadow-sm hover:shadow-md transition-all">
        {item.image_url && (
          <div className="aspect-video w-full overflow-hidden bg-muted">
            <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
          </div>
        )}
        <div className="absolute top-2 right-2 flex gap-1">
          {isFree ? <Badge className="bg-emerald-500 text-white border-0">GRATIS</Badge> : <Badge className="bg-amber-500 text-white border-0">Diskon {item.discount_percent}%</Badge>}
        </div>
        <div className="p-4 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-foreground line-clamp-2">{item.title}</h3>
            <Badge variant="outline" className="text-[10px] shrink-0">{item.source_type === 'product' ? 'Produk' : 'App'}</Badge>
          </div>
          {item.description && <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>}
          {item.price != null && item.price > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <span className="line-through text-muted-foreground">Rp {item.price.toLocaleString('id-ID')}</span>
              {isFree ? <span className="font-bold text-emerald-600">GRATIS</span> : <span className="font-bold text-primary">Rp {Math.round(item.price * (1 - item.discount_percent / 100)).toLocaleString('id-ID')}</span>}
            </div>
          )}
          <div className="flex flex-col gap-2 pt-1">
            {item.discount_code && (
              <Button variant="outline" size="sm" className="w-full justify-between" onClick={() => copyCode(item.discount_code!)}>
                <span className="flex items-center gap-1"><Tag className="w-3 h-3" />Kode: <span className="font-mono font-bold">{item.discount_code}</span></span>
                <Copy className="w-3 h-3" />
              </Button>
            )}
            <Button size="sm" className="w-full" asChild>
              <a href={link} target="_blank" rel="noopener noreferrer"><ExternalLink className="w-3 h-3 mr-1" />{isFree ? 'Akses Gratis' : 'Beli dengan Diskon'}</a>
            </Button>
            {renderBonusTexts(item.id, true)}
          </div>
        </div>
      </div>
    );
  };

  return (
    <MemberLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Gift className="w-6 h-6 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-foreground">Bonus Member</h1>
            <p className="text-sm text-muted-foreground">Produk & aplikasi eksklusif — gratis atau diskon spesial!</p>
          </div>
        </div>

        {/* Section 1: Bonus Global (tier-based) */}
        {bonusesQuery.isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-64 w-full rounded-xl" />)}
          </div>
        ) : bonuses.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Gift className="w-5 h-5" /> Bonus Tier
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {bonuses.map(renderBonusCard)}
            </div>
          </div>
        )}

        {/* Section 2: Bonus Bundle Saya */}
        {myBundlesQuery.isLoading ? (
          <Skeleton className="h-48 w-full rounded-xl" />
        ) : myBundles.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Package className="w-5 h-5" /> Bonus Bundle Saya
            </h2>
            {myBundles.map((bundle: any) => (
              <div key={bundle.id} className="space-y-3">
                <div className="flex items-center gap-2">
                  <Badge variant="outline"><Package className="w-3 h-3 mr-1" />{bundle.title}</Badge>
                  {bundle.description && <span className="text-sm text-muted-foreground">{bundle.description}</span>}
                </div>
                {bundle.items?.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {bundle.items.map(renderBundleItemCard)}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Belum ada item dalam bundle ini.</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!bonusesQuery.isLoading && !myBundlesQuery.isLoading && bonuses.length === 0 && myBundles.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <Gift className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p>Belum ada bonus yang tersedia saat ini.</p>
          </div>
        )}
      </div>

      {/* Locked dialog */}
      <Dialog open={lockedDialog.open} onOpenChange={o => setLockedDialog({ open: o, tier: '' })}>
        <DialogContent>
          <DialogHeader><DialogTitle>🔒 Bonus Terkunci</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">
            Bonus ini khusus untuk member <strong>{lockedDialog.tier.toUpperCase()}</strong>.
            Upgrade membership kamu untuk mengakses semua bonus eksklusif.
          </p>
          {whatsappLink && (
            <Button asChild className="mt-2">
              <a href={whatsappLink} target="_blank" rel="noopener noreferrer">Hubungi Admin untuk Upgrade</a>
            </Button>
          )}
        </DialogContent>
      </Dialog>
    </MemberLayout>
  );
};

export default MemberBonusPage;
