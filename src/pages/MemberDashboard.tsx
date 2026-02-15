import React from 'react';
import { MemberLayout } from '@/components/member/MemberLayout';
import { MaterialCard } from '@/components/member/MaterialCard';
import { usePromoMaterials } from '@/hooks/usePromoMaterials';
import { Skeleton } from '@/components/ui/skeleton';
import { Package } from 'lucide-react';

const MemberDashboard = () => {
  const { materialsQuery } = usePromoMaterials();

  return (
    <MemberLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Materi Promosi</h1>
          <p className="text-muted-foreground">Download materi promosi sesuai level membership Anda</p>
        </div>

        {materialsQuery.isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        ) : materialsQuery.data && materialsQuery.data.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {materialsQuery.data.map(material => (
              <MaterialCard key={material.id} material={material} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Belum ada materi tersedia untuk level Anda</p>
          </div>
        )}
      </div>
    </MemberLayout>
  );
};

export default MemberDashboard;
