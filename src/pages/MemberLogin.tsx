import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LogIn, Lock } from 'lucide-react';
import { RateLimiter } from '@/lib/rateLimiter';
import { logSecurityEvent } from '@/lib/securityLogger';

const memberRateLimiter = new RateLimiter('member_login');

const MemberLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [lockoutSec, setLockoutSec] = useState(0);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        const { data: isAdmin } = await supabase.rpc('is_admin', { user_id: session.user.id });
        if (isAdmin) {
          navigate('/admin/dashboard', { replace: true });
        } else {
          navigate('/member/dashboard', { replace: true });
        }
      }
    });
  }, [navigate]);

  useEffect(() => {
    const status = memberRateLimiter.isLocked();
    if (status.locked) {
      setLockoutSec(status.remainingSeconds);
    }
  }, []);

  useEffect(() => {
    if (lockoutSec <= 0) return;
    const timer = setInterval(() => {
      setLockoutSec((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSec]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const lockStatus = memberRateLimiter.isLocked();
    if (lockStatus.locked) {
      setLockoutSec(lockStatus.remainingSeconds);
      toast({
        title: 'Percobaan Dikunci',
        description: `Terlalu banyak percobaan gagal. Silakan tunggu ${lockStatus.remainingSeconds} detik.`,
        variant: 'destructive',
      });
      logSecurityEvent({
        type: 'AUTH_RATE_LIMITED',
        message: 'Member login percobaan diblokir oleh rate limiter',
        context: { email },
      });
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error) {
      const failStatus = memberRateLimiter.recordFailure();
      logSecurityEvent({
        type: 'AUTH_LOGIN_FAILED',
        message: 'Percobaan login member gagal',
        context: { email, attempts: failStatus.attempts },
      });

      if (failStatus.locked) {
        setLockoutSec(failStatus.remainingSeconds);
        toast({
          title: 'Akses Dikunci Sementara',
          description: `Terlalu banyak percobaan gagal. Silakan tunggu ${failStatus.remainingSeconds} detik.`,
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Gagal login',
          description: error.message || 'Email atau password salah.',
          variant: 'destructive',
        });
      }
      setLoading(false);
      return;
    }

    memberRateLimiter.reset();
    logSecurityEvent({
      type: 'AUTH_LOGIN_SUCCESS',
      message: 'Pengguna berhasil masuk',
      context: { email },
    });

    const { data: authData } = await supabase.auth.getUser();
    if (authData?.user) {
      const { data: isAdmin } = await supabase.rpc('is_admin', { user_id: authData.user.id });
      if (isAdmin) {
        toast({
          title: 'Login Berhasil sebagai Admin',
          description: 'Mengarahkan ke Dashboard Admin...',
        });
        navigate('/admin/dashboard');
        setLoading(false);
        return;
      }
    }

    navigate('/member/dashboard');
    setLoading(false);
  };

  const isLocked = lockoutSec > 0;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
            <LogIn className="w-6 h-6 text-primary" />
          </div>
          <CardTitle>Login Member Area</CardTitle>
          <CardDescription>Masuk ke akun member Anda</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="email@contoh.com"
                disabled={loading || isLocked}
                autoComplete="email"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <a
                  href="https://wa.me/6288228511309?text=Halo%20Admin%20PakHusnul.id,%20saya%20lupa%20password%20akun%20member%20saya.%20Mohon%20bantuannya."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-primary hover:underline"
                >
                  Lupa password?
                </a>
              </div>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="Password Anda"
                disabled={loading || isLocked}
                autoComplete="current-password"
              />
            </div>

            {isLocked && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-lg text-xs flex items-center gap-2">
                <Lock className="w-4 h-4 shrink-0" />
                <span>Percobaan dikunci sementara. Silakan tunggu {lockoutSec} detik.</span>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading || isLocked}>
              {loading ? 'Masuk...' : isLocked ? `Terkunci (${lockoutSec}s)` : 'Login'}
            </Button>
          </form>
          <p className="text-center text-sm text-muted-foreground mt-4">
            Belum punya akun?{' '}
            <Link to="/member/register" className="text-primary hover:underline">Daftar di sini</Link>
          </p>
          <p className="text-center text-sm text-muted-foreground mt-2">
            <Link to="/" className="text-muted-foreground hover:text-foreground">← Kembali ke halaman utama</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default MemberLogin;
