import React, { useState } from 'react';
import { MemberLayout } from '@/components/member/MemberLayout';
import { useMemberBonuses, MemberBonus } from '@/hooks/useMemberBonuses';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { useProfile } from '@/hooks/useProfile';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { TierBadge } from '@/components/member/TierBadge';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Gift, Lock, ExternalLink, Copy, Tag } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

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
  const [lockedDialog, setLockedDialog] = useState<{ open: boolean; tier: string }>({ open: false, tier: '' });

  const userTier = (profile?.tier || 'free') as MemberTier;
  const bonuses = bonusesQuery.data || [];

  const whatsappLink = profileConfig?.whatsapp
    ? `https://wa.me/${profileConfig.whatsapp.replace(/[^0-9]/g, '')}?text=Halo%20admin,%20saya%20ingin%20upgrade%20membership%20saya.`
    : null;

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({ title: 'Kode diskon disalin!', description: code });
  };

  const renderBonusCard = (bonus: MemberBonus) => {
    const hasAccess = tierGte(userTier, bonus.min_tier);
    const isFree = bonus.discount_percent === 100;
    const link = bonus.custom_link || bonus.original_link || '#';

    return (
      <div
        key={bonus.id}
        className={`relative rounded-xl border bg-card overflow-hidden transition-all ${
          hasAccess ? 'shadow-sm hover:shadow-md' : 'opacity-70'
        }`}
      >
        {/* Image */}
        {bonus.image_url && (
          <div className="aspect-video w-full overflow-hidden bg-muted">
            <img
              src={bonus.image_url}
              alt={bonus.title}
              className={`w-full h-full object-cover ${!hasAccess ? 'blur-sm' : ''}`}
            />
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-2 right-2 flex gap-1">
          {isFree ? (
            <Badge className="bg-emerald-500 text-white border-0">GRATIS</Badge>
          ) : (
            <Badge className="bg-amber-500 text-white border-0">Diskon {bonus.discount_percent}%</Badge>
          )}
        </div>
        <div className="absolute top-2 left-2">
          <TierBadge tier={bonus.min_tier as MemberTier} />
        </div>

        {/* Content */}
        <div className="p-4 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-foreground line-clamp-2">{bonus.title}</h3>
            <Badge variant="outline" className="text-[10px] shrink-0">
              {bonus.source_type === 'product' ? 'Produk' : 'App'}
            </Badge>
          </div>

          {bonus.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">{bonus.description}</p>
          )}

          {/* Price info */}
          {bonus.price != null && bonus.price > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <span className="line-through text-muted-foreground">
                Rp {bonus.price.toLocaleString('id-ID')}
              </span>
              {isFree ? (
                <span className="font-bold text-emerald-600">GRATIS</span>
              ) : (
                <span className="font-bold text-primary">
                  Rp {Math.round(bonus.price * (1 - bonus.discount_percent / 100)).toLocaleString('id-ID')}
                </span>
              )}
            </div>
          )}

          {/* Actions */}
          {hasAccess ? (
            <div className="flex flex-col gap-2 pt-1">
              {bonus.discount_code && !isFree && (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-between"
                  onClick={() => copyCode(bonus.discount_code!)}
                >
                  <span className="flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    Kode: <span className="font-mono font-bold">{bonus.discount_code}</span>
                  </span>
                  <Copy className="w-3 h-3" />
                </Button>
              )}
              <Button size="sm" className="w-full" asChild>
                <a href={link} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-3 h-3 mr-1" />
                  {isFree ? 'Akses Gratis' : 'Beli dengan Diskon'}
                </a>
              </Button>
            </div>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={() => setLockedDialog({ open: true, tier: bonus.min_tier })}
            >
              <Lock className="w-3 h-3 mr-1" />
              Khusus {bonus.min_tier.toUpperCase()}
            </Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <MemberLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Gift className="w-6 h-6 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-foreground">Bonus Member</h1>
            <p className="text-sm text-muted-foreground">
              Produk & aplikasi eksklusif untuk member — gratis atau diskon spesial!
            </p>
          </div>
        </div>

        {bonusesQuery.isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-64 w-full rounded-xl" />)}
          </div>
        ) : bonuses.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Gift className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p>Belum ada bonus yang tersedia saat ini.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {bonuses.map(renderBonusCard)}
          </div>
        )}
      </div>

      {/* Locked dialog */}
      <Dialog open={lockedDialog.open} onOpenChange={o => setLockedDialog({ open: o, tier: '' })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>🔒 Bonus Terkunci</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Bonus ini khusus untuk member <strong>{lockedDialog.tier.toUpperCase()}</strong>.
            Upgrade membership kamu untuk mengakses semua bonus eksklusif.
          </p>
          {whatsappLink && (
            <Button asChild className="mt-2">
              <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                Hubungi Admin untuk Upgrade
              </a>
            </Button>
          )}
        </DialogContent>
      </Dialog>
    </MemberLayout>
  );
};

export default MemberBonusPage;
