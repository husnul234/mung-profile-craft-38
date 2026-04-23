import { MemberLayout } from '@/components/member/MemberLayout';
import { PromoMaterialsView } from '@/components/member/PromoMaterialsView';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { TierBadge } from '@/components/member/TierBadge';

const MemberPromoMaterials = () => {
  const { profile } = useMemberAuth();
  const userTier = profile?.tier || 'free';

  return (
    <MemberLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Materi Promosi</h1>
          <p className="text-muted-foreground">
            Download materi promosi sesuai level membership Anda. Level Anda: <TierBadge tier={userTier as 'free' | 'premium' | 'vip'} />
          </p>
        </div>

        <PromoMaterialsView />
      </div>
    </MemberLayout>
  );
};

export default MemberPromoMaterials;