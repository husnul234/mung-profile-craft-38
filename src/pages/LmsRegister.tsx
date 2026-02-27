import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap } from 'lucide-react';

const LmsRegister = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin + '/lms/login',
      },
    });

    if (error) {
      toast({ title: 'Gagal mendaftar', description: error.message, variant: 'destructive' });
      setLoading(false);
      return;
    }

    // Insert lms_students profile
    if (data.user) {
      const { error: profileError } = await supabase
        .from('lms_students')
        .insert({ user_id: data.user.id, full_name: fullName, whatsapp: whatsapp || null });

      if (profileError) {
        console.error('Failed to create LMS student profile:', profileError);
      }
    }

    toast({ title: 'Registrasi berhasil!', description: 'Silakan cek email untuk verifikasi akun Anda.' });
    setLoading(false);
    navigate('/lms/login');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
            <GraduationCap className="w-6 h-6 text-primary" />
          </div>
          <CardTitle>Daftar Siswa LMS</CardTitle>
          <CardDescription>Akses kursus dan materi pembelajaran</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Nama Lengkap</Label>
              <Input id="fullName" value={fullName} onChange={e => setFullName(e.target.value)} required placeholder="Nama lengkap Anda" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="email@contoh.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} placeholder="Minimal 6 karakter" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="whatsapp">No. WhatsApp <span className="text-muted-foreground">(opsional)</span></Label>
              <Input id="whatsapp" value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="08xxxxxxxxxx" />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Mendaftar...' : 'Daftar Sekarang'}
            </Button>
          </form>
          <p className="text-center text-sm text-muted-foreground mt-4">
            Sudah punya akun LMS?{' '}
            <Link to="/lms/login" className="text-primary hover:underline">Login di sini</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default LmsRegister;
