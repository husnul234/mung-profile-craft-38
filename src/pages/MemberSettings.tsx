import React, { useState } from 'react';
import { MemberLayout } from '@/components/member/MemberLayout';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { TierBadge } from '@/components/member/TierBadge';
import { KeyRound, Shield, Eye, EyeOff, User, Mail, Phone, Lock, CheckCircle2, AlertCircle } from 'lucide-react';

const MemberSettings = () => {
  const { user, profile } = useMemberAuth();
  const { toast } = useToast();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Password validation
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword;
  const isLengthValid = newPassword.length >= 6;
  const isFormValid = isLengthValid && passwordsMatch;

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    setLoading(true);
    setSuccessMessage('');

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        throw error;
      }

      setSuccessMessage('Kata sandi Anda berhasil diperbarui! Silakan gunakan kata sandi baru ini saat login berikutnya.');
      setNewPassword('');
      setConfirmPassword('');
      toast({
        title: 'Berhasil!',
        description: 'Kata sandi akun Anda telah berhasil diubah.',
      });
    } catch (err: any) {
      toast({
        title: 'Gagal mengubah kata sandi',
        description: err.message || 'Terjadi kesalahan saat memperbarui kata sandi.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <MemberLayout>
      <div className="space-y-6 max-w-4xl">
        {/* Page Header */}
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">Pengaturan Akun & Keamanan</h1>
          <p className="text-sm text-muted-foreground">
            Kelola data akun Anda dan ubah kata sandi untuk menjaga keamanan akun member Anda.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Card: Informasi Profil */}
          <Card className="h-fit">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="w-5 h-5 text-primary" />
                  Profil Member
                </CardTitle>
                {profile && <TierBadge tier={profile.tier as 'free' | 'premium' | 'vip'} />}
              </div>
              <CardDescription>
                Informasi identitas akun Anda yang terdaftar pada sistem PakHusnul.id
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="space-y-1 border-b pb-3">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" /> Nama Lengkap
                </span>
                <p className="font-semibold text-foreground text-base">
                  {profile?.full_name || 'Member PakHusnul'}
                </p>
              </div>

              <div className="space-y-1 border-b pb-3">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" /> Alamat Email Login
                </span>
                <p className="font-mono text-foreground font-medium">
                  {user?.email || '-'}
                </p>
              </div>

              <div className="space-y-1 border-b pb-3">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" /> Nomor WhatsApp
                </span>
                <p className="font-mono text-foreground font-medium">
                  {profile?.whatsapp || '-'}
                </p>
              </div>

              <div className="space-y-1 pt-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-emerald-500" /> Status Akun
                </span>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  {profile?.is_approved ? 'Akun Aktif & Terverifikasi' : 'Menunggu Verifikasi'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Card: Ganti Password Mandiri */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-primary" />
                Ganti Kata Sandi Pribadi
              </CardTitle>
              <CardDescription>
                Ubah kata sandi sementara Anda menjadi kata sandi pribadi yang hanya Anda ketahui.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {successMessage && (
                <div className="mb-4 p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-600 dark:text-emerald-400 text-xs flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{successMessage}</span>
                </div>
              )}

              <form onSubmit={handleUpdatePassword} className="space-y-4">
                {/* Password Baru */}
                <div className="space-y-1.5">
                  <Label htmlFor="new-password">Kata Sandi Baru</Label>
                  <div className="relative">
                    <Input
                      id="new-password"
                      type={showPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={e => {
                        setNewPassword(e.target.value);
                        setSuccessMessage('');
                      }}
                      required
                      minLength={6}
                      placeholder="Minimal 6 karakter"
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {newPassword.length > 0 && !isLengthValid && (
                    <p className="text-[11px] text-destructive flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Minimal 6 karakter
                    </p>
                  )}
                </div>

                {/* Konfirmasi Password Baru */}
                <div className="space-y-1.5">
                  <Label htmlFor="confirm-password">Konfirmasi Kata Sandi Baru</Label>
                  <div className="relative">
                    <Input
                      id="confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={e => {
                        setConfirmPassword(e.target.value);
                        setSuccessMessage('');
                      }}
                      required
                      minLength={6}
                      placeholder="Ketik ulang kata sandi baru"
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {confirmPassword.length > 0 && (
                    <p className={`text-[11px] flex items-center gap-1 ${passwordsMatch ? 'text-emerald-500' : 'text-destructive'}`}>
                      {passwordsMatch ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" /> Kata sandi cocok
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3 h-3" /> Kata sandi belum cocok
                        </>
                      )}
                    </p>
                  )}
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    className="w-full gap-2"
                    disabled={!isFormValid || loading}
                  >
                    <Lock className="w-4 h-4" />
                    {loading ? 'Menyimpan Kata Sandi...' : 'Simpan Kata Sandi Baru'}
                  </Button>
                </div>

                <p className="text-[11px] text-muted-foreground text-center">
                  Setelah kata sandi diubah, akun Anda akan terlindungi secara privat.
                </p>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </MemberLayout>
  );
};

export default MemberSettings;
