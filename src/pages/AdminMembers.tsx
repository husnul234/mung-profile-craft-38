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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Users, Shield, ShieldOff, KeyRound, Copy, Check } from 'lucide-react';

type MemberTier = 'free' | 'premium' | 'vip';

interface MemberProfile {
  id: string;
  user_id: string;
  full_name: string;
  whatsapp: string | null;
  tier: MemberTier;
  is_approved: boolean;
  created_at: string;
  email: string;
}

const AdminMembers = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [resetDialog, setResetDialog] = useState<{ open: boolean; member: MemberProfile | null; link: string; loading: boolean }>({
    open: false, member: null, link: '', loading: false,
  });
  const [copied, setCopied] = useState(false);

  const { data: members, isLoading } = useQuery({
    queryKey: ['admin-members'],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-manage-members`,
        {
          headers: {
            Authorization: `Bearer ${session?.access_token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      if (!res.ok) throw new Error('Failed to fetch members');
      return (await res.json()) as MemberProfile[];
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

  const handleResetPassword = async (member: MemberProfile) => {
    setResetDialog({ open: true, member, link: '', loading: true });
    setCopied(false);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-manage-members`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${session?.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ action: 'reset-password', user_id: member.user_id }),
        }
      );
      if (!res.ok) throw new Error('Failed to generate reset link');
      const data = await res.json();
      setResetDialog(prev => ({ ...prev, link: data.reset_link, loading: false }));
    } catch (err: any) {
      toast({ title: 'Gagal generate link reset', description: err.message, variant: 'destructive' });
      setResetDialog(prev => ({ ...prev, open: false, loading: false }));
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(resetDialog.link);
    setCopied(true);
    toast({ title: 'Link berhasil disalin!' });
    setTimeout(() => setCopied(false), 2000);
  };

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
                    <p className="text-xs text-muted-foreground truncate">{member.email || '-'}</p>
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
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8"
                      onClick={() => handleResetPassword(member)}
                    >
                      <KeyRound className="w-4 h-4 mr-1" /> Reset Password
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

      {/* Reset Password Dialog */}
      <Dialog open={resetDialog.open} onOpenChange={(open) => !open && setResetDialog(prev => ({ ...prev, open: false }))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset Password</DialogTitle>
            <DialogDescription>
              {resetDialog.member
                ? `Generate link reset password untuk ${resetDialog.member.full_name} (${resetDialog.member.email})`
                : ''}
            </DialogDescription>
          </DialogHeader>
          {resetDialog.loading ? (
            <div className="py-6 text-center text-sm text-muted-foreground">Generating link...</div>
          ) : resetDialog.link ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">Salin link di bawah ini dan kirim ke member via WhatsApp:</p>
              <div className="flex gap-2">
                <input
                  readOnly
                  value={resetDialog.link}
                  className="flex-1 text-xs border rounded px-2 py-1.5 bg-muted truncate"
                />
                <Button size="sm" onClick={copyLink}>
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetDialog(prev => ({ ...prev, open: false }))}>
              Tutup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminMembers;
