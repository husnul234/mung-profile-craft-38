import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TierBadge } from './TierBadge';
import { Image, FileText, Video, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { PromoMaterial } from '@/hooks/usePromoMaterials';

const typeIcons = {
  image: Image,
  caption: FileText,
  video: Video,
  bundle: Package,
};

const typeLabels = {
  image: 'Gambar/Banner',
  caption: 'Caption',
  video: 'Video',
  bundle: 'Bundle',
};

export function MaterialCard({ material }: { material: PromoMaterial }) {
  const navigate = useNavigate();
  const Icon = typeIcons[material.type];

  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => navigate(`/member/material/${material.id}`)}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Icon className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">{typeLabels[material.type]}</span>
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
