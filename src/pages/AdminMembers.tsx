import React, { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { TierBadge } from '@/components/member/TierBadge';
import { Users, Shield, ShieldOff } from 'lucide-react';

type MemberTier = 'free' | 'premium' | 'vip';

interface MemberProfile {
  id: string;
  user_id: string;
  full_name: string;
  whatsapp: string | null;
  tier: MemberTier;
  is_approved: boolean;
  created_at: string;
}

const AdminMembers = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: members, isLoading } = useQuery({
    queryKey: ['admin-members'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('member_profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as unknown as MemberProfile[];
    },
  });

  const updateMember = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Record<string, any> }) => {
      const { error } = await supabase
        .from('member_profiles')
        .update(updates as any)
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-members'] });
      toast({ title: 'Member berhasil diupdate' });
    },
    onError: (e: Error) => {
      toast({ title: 'Gagal update member', description: e.message, variant: 'destructive' });
    },
  });

  return (
    <AdminLayout title="Kelola Member">
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Users className="w-6 h-6" />
          <h1 className="text-2xl font-bold">Kelola Member</h1>
          {members && (
            <Badge variant="secondary">{members.length} member</Badge>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : members && members.length > 0 ? (
          <div className="space-y-3">
            {members.map(member => (
              <div key={member.id} className="border rounded-lg p-3 space-y-3">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{member.full_name}</p>
                    <p className="text-sm text-muted-foreground">{member.whatsapp || '-'}</p>
                    <p className="text-xs text-muted-foreground md:hidden">
                      {new Date(member.created_at).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Select
                      value={member.tier}
                      onValueChange={(value) =>
                        updateMember.mutate({ id: member.id, updates: { tier: value } })
                      }
                    >
                      <SelectTrigger className="w-28 h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="free">Free</SelectItem>
                        <SelectItem value="premium">Premium</SelectItem>
                        <SelectItem value="vip">VIP</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8"
                      onClick={() =>
                        updateMember.mutate({ id: member.id, updates: { is_approved: !member.is_approved } })
                      }
                    >
                      {member.is_approved ? (
                        <><Shield className="w-4 h-4 mr-1 text-primary" /> Aktif</>
                      ) : (
                        <><ShieldOff className="w-4 h-4 mr-1 text-destructive" /> Diblokir</>
                      )}
                    </Button>
                    <span className="hidden md:inline text-xs text-muted-foreground">
                      {new Date(member.created_at).toLocaleDateString('id-ID')}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center py-12 text-muted-foreground">Belum ada member terdaftar</p>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminMembers;
