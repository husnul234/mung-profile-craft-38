import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { useAdmin } from '@/hooks/useAdmin';
import { RateLimiter } from '@/lib/rateLimiter';
import { logSecurityEvent } from '@/lib/securityLogger';
import { ShieldCheck, Lock } from 'lucide-react';

const rateLimiter = new RateLimiter('admin_login');

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [lockoutSec, setLockoutSec] = useState(0);
  const navigate = useNavigate();
  const { user, isAdmin } = useAdmin();

  useEffect(() => {
    if (user && isAdmin) {
      navigate('/admin/dashboard');
    }
  }, [user, isAdmin, navigate]);

  useEffect(() => {
    const status = rateLimiter.isLocked();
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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    const lockStatus = rateLimiter.isLocked();
    if (lockStatus.locked) {
      setLockoutSec(lockStatus.remainingSeconds);
      toast.error(`Terlalu banyak percobaan gagal. Silakan tunggu ${lockStatus.remainingSeconds} detik.`);
      logSecurityEvent({
        type: 'AUTH_RATE_LIMITED',
        message: 'Admin login percobaan diblokir oleh rate limiter',
        context: { email },
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) throw error;

      rateLimiter.reset();
      logSecurityEvent({
        type: 'AUTH_LOGIN_SUCCESS',
        message: 'Admin berhasil masuk',
        context: { email },
      });

      toast.success('Login berhasil!');
      navigate('/admin/dashboard');
    } catch (error: any) {
      const failStatus = rateLimiter.recordFailure();
      logSecurityEvent({
        type: 'AUTH_LOGIN_FAILED',
        message: 'Percobaan login admin gagal',
        context: { email, attempts: failStatus.attempts },
      });

      if (failStatus.locked) {
        setLockoutSec(failStatus.remainingSeconds);
        toast.error(`Terlalu banyak percobaan gagal. Akses dikunci selama ${failStatus.remainingSeconds} detik.`);
      } else {
        toast.error(error.message || 'Login gagal. Periksa kembali email dan kata sandi.');
      }
    } finally {
      setLoading(false);
    }
  };

  const isLocked = lockoutSec > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-border/60 shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
            <ShieldCheck className="w-6 h-6 text-primary" />
          </div>
          <CardTitle className="text-xl">Admin Secure Portal</CardTitle>
          <CardDescription>
            Masuk ke panel manajemen administrator
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Administrator</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading || isLocked}
                autoComplete="email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading || isLocked}
                autoComplete="current-password"
              />
            </div>

            {isLocked && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-lg text-xs flex items-center gap-2">
                <Lock className="w-4 h-4 shrink-0" />
                <span>Percobaan dikunci sementara demi keamanan. Tunggu {lockoutSec} detik.</span>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading || isLocked}>
              {loading ? 'Memverifikasi...' : isLocked ? `Terkunci (${lockoutSec}s)` : 'Login Admin'}
            </Button>
          </form>

          <p className="text-center text-xs text-muted-foreground mt-4">
            Portal ini dilindungi pemantauan keamanan & rate limiting.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLogin;
