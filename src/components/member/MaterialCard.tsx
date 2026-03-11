import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TierBadge, tierBorderClass } from './TierBadge';
import { Lock, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { PromoMaterial } from '@/hooks/usePromoMaterials';
import { Badge } from '@/components/ui/badge';

interface MaterialCardProps {
  material: PromoMaterial;
  isLocked?: boolean;
  onLockedClick?: () => void;
}

export function MaterialCard({ material, isLocked = false, onLockedClick }: MaterialCardProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (isLocked) {
      onLockedClick?.();
    } else {
      navigate(`/member/material/${material.id}`);
    }
  };

  return (
    <Card
      className={`cursor-pointer transition-all border-l-4 ${tierBorderClass[material.min_tier]} ${isLocked ? 'opacity-60 hover:opacity-80' : 'hover:shadow-md'}`}
      onClick={handleClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {isLocked ? (
              <Lock className="w-4 h-4 text-muted-foreground" />
            ) : (
              <FileText className="w-4 h-4 text-muted-foreground" />
            )}
            <Badge variant="outline" className="text-xs">{material.type}</Badge>
          </div>
          <TierBadge tier={material.min_tier} />
        </div>
        <CardTitle className="text-base">{material.title}</CardTitle>
      </CardHeader>
      {material.description && (
        <CardContent className="pt-0">
          <p className="text-sm text-muted-foreground line-clamp-2">{material.description}</p>
        </CardContent>
      )}
    </Card>
  );
}
