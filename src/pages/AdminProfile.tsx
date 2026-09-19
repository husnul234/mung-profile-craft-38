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
import { Loader2, Save, RotateCcw, Upload } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

const AdminProfile = () => {
  const { data, isLoading, error } = useProfile();
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);
  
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
      toast.success('Profil berhasil disimpan');
    },
    onError: () => {
      toast.error('Gagal mengupdate profil');
    },
  });

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      setFormData(prev => ({ ...prev, avatar_url: publicUrl }));
      toast.success('Avatar berhasil diupload');
    } catch (error) {
      toast.error('Gagal mengupload avatar');
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  const handleReset = () => {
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
      toast.info('Form telah dikembalikan ke data tersimpan');
    }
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
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nama *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="Nama Lengkap"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="Profesi / Bio Singkat"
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
                />
              </div>
              
              {/* Avatar Section */}
              <div className="space-y-4 md:col-span-2 pt-2 border-t">
                <div className="flex items-center gap-4">
                  <Avatar className="h-20 w-20 border shadow-xs">
                    <AvatarImage src={formData.avatar_url || '/pp.png'} alt="Avatar" />
                    <AvatarFallback>{formData.name.charAt(0) || 'A'}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-1">
                    <Label className="text-base font-semibold">Avatar / Foto Profil</Label>
                    <p className="text-xs sm:text-sm text-muted-foreground">Upload foto dari perangkat Anda atau masukkan URL gambar langsung.</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="avatar_file">Upload Avatar dari Perangkat</Label>
                    <div className="flex gap-2 items-center">
                      <Input
                        id="avatar_file"
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        disabled={uploading}
                      />
                      {uploading && <Loader2 className="h-5 w-5 animate-spin text-primary shrink-0" />}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="avatar_url">Atau Masukkan Avatar URL</Label>
                    <Input
                      id="avatar_url"
                      type="url"
                      placeholder="https://..."
                      value={formData.avatar_url}
                      onChange={(e) => setFormData({ ...formData, avatar_url: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            </div>
            
            {/* Actions */}
            <div className="flex items-center gap-3 pt-4 border-t">
              <Button type="submit" disabled={updateMutation.isPending || uploading} className="gap-2">
                {updateMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>Simpan Perubahan</span>
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                disabled={updateMutation.isPending || uploading}
                className="gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset Perubahan</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default AdminProfile;
