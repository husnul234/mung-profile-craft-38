import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useProfile } from '@/hooks/useProfile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const AdminProfile = () => {
  const { data, isLoading, error } = useProfile();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    title: '',
    whatsapp: '',
    instagram: '',
    youtube: '',
    facebook: '',
    threads: '',
    shop_link: '',
    avatar_url: '',
  });

  // Set form data when profile loads
  useEffect(() => {
    if (data) {
      setFormData({
        name: data.name || '',
        title: data.title || '',
        whatsapp: data.whatsapp || '',
        instagram: data.instagram || '',
        youtube: data.youtube || '',
        facebook: data.facebook || '',
        threads: data.threads || '',
        shop_link: data.shop_link || '',
        avatar_url: data.avatar_url || '',
      });
    }
  }, [data]);

  const updateMutation = useMutation({
    mutationFn: async (updates: typeof formData) => {
      const { error } = await supabase
        .from('profiles_config')
        .update(updates)
        .eq('id', data?.id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Profile berhasil diupdate');
      setIsEditing(false);
    },
    onError: () => {
      toast.error('Gagal mengupdate profile');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  const handleCancel = () => {
    if (data) {
      setFormData({
        name: data.name || '',
        title: data.title || '',
        whatsapp: data.whatsapp || '',
        instagram: data.instagram || '',
        youtube: data.youtube || '',
        facebook: data.facebook || '',
        threads: data.threads || '',
        shop_link: data.shop_link || '',
        avatar_url: data.avatar_url || '',
      });
    }
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <AdminLayout title="Profile Settings">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout title="Profile Settings">
        <p className="text-destructive">Gagal memuat profile.</p>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Profile Settings">
      <Card>
        <CardHeader>
          <CardTitle>Edit Profile & Social Links</CardTitle>
          <CardDescription>Kelola informasi profil dan link media sosial Anda</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nama</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  disabled={!isEditing}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  disabled={!isEditing}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="whatsapp">WhatsApp URL</Label>
                <Input
                  id="whatsapp"
                  type="url"
                  placeholder="https://wa.me/..."
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="instagram">Instagram URL</Label>
                <Input
                  id="instagram"
                  type="url"
                  placeholder="https://instagram.com/..."
                  value={formData.instagram}
                  onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="youtube">YouTube URL</Label>
                <Input
                  id="youtube"
                  type="url"
                  placeholder="https://youtube.com/..."
                  value={formData.youtube}
                  onChange={(e) => setFormData({ ...formData, youtube: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="facebook">Facebook URL</Label>
                <Input
                  id="facebook"
                  type="url"
                  placeholder="https://facebook.com/..."
                  value={formData.facebook}
                  onChange={(e) => setFormData({ ...formData, facebook: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="threads">Threads URL</Label>
                <Input
                  id="threads"
                  type="url"
                  placeholder="https://threads.net/..."
                  value={formData.threads}
                  onChange={(e) => setFormData({ ...formData, threads: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="shop_link">Shop Link</Label>
                <Input
                  id="shop_link"
                  type="url"
                  placeholder="https://..."
                  value={formData.shop_link}
                  onChange={(e) => setFormData({ ...formData, shop_link: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
              
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="avatar_url">Avatar URL</Label>
                <Input
                  id="avatar_url"
                  type="url"
                  placeholder="https://..."
                  value={formData.avatar_url}
                  onChange={(e) => setFormData({ ...formData, avatar_url: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
            </div>
            
            <div className="flex gap-2 pt-4">
              {!isEditing ? (
                <Button type="button" onClick={() => setIsEditing(true)}>
                  Edit
                </Button>
              ) : (
                <>
                  <Button type="submit" disabled={updateMutation.isPending}>
                    {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Simpan
                  </Button>
                  <Button type="button" variant="outline" onClick={handleCancel}>
                    Batal
                  </Button>
                </>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default AdminProfile;
