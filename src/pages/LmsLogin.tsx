import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap } from 'lucide-react';

const LmsLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session) {
        // Check if user is an LMS student
        const { data } = await supabase
          .from('lms_students')
          .select('id')
          .eq('user_id', session.user.id)
          .maybeSingle();
        if (data) navigate('/lms');
      }
    });
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast({ title: 'Gagal login', description: error.message, variant: 'destructive' });
      setLoading(false);
      return;
    }

    // Check lms_students
    const { data: student } = await supabase
      .from('lms_students')
      .select('id')
      .eq('user_id', data.user.id)
      .maybeSingle();

    if (!student) {
      await supabase.auth.signOut();
      toast({ title: 'Akses ditolak', description: 'Akun Anda tidak terdaftar sebagai siswa LMS.', variant: 'destructive' });
      setLoading(false);
      return;
    }

    navigate('/lms');
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
            <GraduationCap className="w-6 h-6 text-primary" />
          </div>
          <CardTitle>Login LMS</CardTitle>
          <CardDescription>Masuk ke akun siswa LMS Anda</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="email@contoh.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Password Anda" />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Masuk...' : 'Login'}
            </Button>
          </form>
          <p className="text-center text-sm text-muted-foreground mt-4">
            Belum punya akun LMS?{' '}
            <Link to="/lms/register" className="text-primary hover:underline">Daftar di sini</Link>
          </p>
          <p className="text-center text-sm text-muted-foreground mt-2">
            <Link to="/" className="text-muted-foreground hover:text-foreground">← Kembali ke halaman utama</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default LmsLogin;
