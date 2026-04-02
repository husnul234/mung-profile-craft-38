import React, { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Gift, Package } from 'lucide-react';
import AdminBonusGlobal from '@/components/admin/bonus/AdminBonusGlobal';
import AdminBonusBundles from '@/components/admin/bonus/AdminBonusBundles';

const AdminBonuses = () => {
  return (
    <AdminLayout title="Bonus Member">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Gift className="w-5 h-5" />
          <h1 className="text-xl font-bold">Bonus Member</h1>
        </div>

        <Tabs defaultValue="global">
          <TabsList>
            <TabsTrigger value="global" className="flex items-center gap-1">
              <Gift className="w-4 h-4" />
              Bonus Global
            </TabsTrigger>
            <TabsTrigger value="bundles" className="flex items-center gap-1">
              <Package className="w-4 h-4" />
              Bonus Bundle
            </TabsTrigger>
          </TabsList>

          <TabsContent value="global">
            <AdminBonusGlobal />
          </TabsContent>

          <TabsContent value="bundles">
            <AdminBonusBundles />
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default AdminBonuses;
