import React, { useState } from 'react';
import { MemberLayout } from '@/components/member/MemberLayout';
import { MaterialCard } from '@/components/member/MaterialCard';
import { usePromoMaterials } from '@/hooks/usePromoMaterials';
import { useProducts } from '@/hooks/useProducts';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { useProfile } from '@/hooks/useProfile';
import { Skeleton } from '@/components/ui/skeleton';
import { Package, ChevronDown } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { TierBadge } from '@/components/member/TierBadge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

type MemberTier = 'free' | 'premium' | 'vip';
const TIER_ORDER: MemberTier[] = ['free', 'premium', 'vip'];

const MemberDashboard = () => {
  const { materialsQuery } = usePromoMaterials();
  const productsQuery = useProducts();
  const { profile } = useMemberAuth();
  const { data: profileConfig } = useProfile();

  const [lockedDialog, setLockedDialog] = useState<{ open: boolean; tier: string }>({ open: false, tier: '' });
  const [openProducts, setOpenProducts] = useState<Record<string, boolean>>({});

  const userTier = profile?.tier || 'free';

  const tierGte = (userTier: string, requiredTier: string) => {
    if (requiredTier === 'free') return true;
    if (requiredTier === 'premium') return userTier === 'premium' || userTier === 'vip';
    if (requiredTier === 'vip') return userTier === 'vip';
    return false;
  };

  const products = productsQuery.data || [];
  const materials = materialsQuery.data || [];
  const isLoading = productsQuery.isLoading || materialsQuery.isLoading;

  const whatsappLink = profileConfig?.whatsapp
    ? `https://wa.me/${profileConfig.whatsapp.replace(/[^0-9]/g, '')}?text=Halo%20admin,%20saya%20ingin%20upgrade%20membership%20saya.`
    : null;

  const productsWithMaterials = products.filter(p => materials.some(m => m.product_id === p.id));

  const toggleProduct = (productId: string) => {
    setOpenProducts(prev => ({ ...prev, [productId]: !prev[productId] }));
  };

  // Default all products to expanded on first render
  const isProductOpen = (productId: string) => {
    return openProducts[productId] === undefined ? true : openProducts[productId];
  };

  return (
    <MemberLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Materi Promosi</h1>
          <p className="text-muted-foreground">
            Download materi promosi sesuai level membership Anda. Level Anda: <TierBadge tier={userTier as any} />
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-40 w-full" />)}
          </div>
        ) : productsWithMaterials.length > 0 ? (
          <div className="space-y-4">
            {productsWithMaterials.map(product => {
              const productMaterials = materials.filter(m => m.product_id === product.id);
              const open = isProductOpen(product.id);

              // Group by tier
              const materialsByTier = TIER_ORDER.map(tier => ({
                tier,
                items: productMaterials.filter(m => m.min_tier === tier),
              })).filter(g => g.items.length > 0);

              return (
                <Collapsible key={product.id} open={open} onOpenChange={() => toggleProduct(product.id)}>
                  <CollapsibleTrigger asChild>
                    <button className="w-full flex items-center gap-3 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
                      {product.image_url && (
                        <img src={product.image_url} alt="" className="w-12 h-12 rounded-lg object-cover" />
                      )}
                      <div className="text-left flex-1">
                        <h2 className="text-lg font-semibold">{product.title}</h2>
                        <p className="text-xs text-muted-foreground">{productMaterials.length} materi tersedia</p>
                      </div>
                      <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="pt-3 space-y-4 pl-2">
                      {materialsByTier.map(({ tier, items }) => (
                        <div key={tier} className="space-y-2">
                          <div className="flex items-center gap-2">
                            <TierBadge tier={tier} />
                            <span className="text-xs text-muted-foreground">({items.length} materi)</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {items.map(material => {
                              const isLocked = !tierGte(userTier, material.min_tier);
                              return (
                                <MaterialCard
                                  key={material.id}
                                  material={material}
                                  isLocked={isLocked}
                                  onLockedClick={() => setLockedDialog({ open: true, tier: material.min_tier })}
                                />
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Belum ada materi promosi tersedia</p>
          </div>
        )}
      </div>

      <Dialog open={lockedDialog.open} onOpenChange={open => setLockedDialog({ ...lockedDialog, open })}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-center">Materi Terkunci 🔒</DialogTitle>
          </DialogHeader>
          <div className="text-center space-y-4 py-2">
            <p className="text-muted-foreground">
              Materi ini untuk member <TierBadge tier={lockedDialog.tier as any} size="lg" />.
              Silakan hubungi admin untuk upgrade membership Anda.
            </p>
            {whatsappLink ? (
              <Button asChild className="w-full">
                <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                  Hubungi via WhatsApp
                </a>
              </Button>
            ) : (
              <p className="text-sm text-muted-foreground">Hubungi admin untuk informasi upgrade.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </MemberLayout>
  );
};

export default MemberDashboard;
