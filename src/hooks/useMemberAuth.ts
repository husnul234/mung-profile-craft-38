import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { User, Session } from '@supabase/supabase-js';

type MemberTier = 'free' | 'premium' | 'vip';

interface MemberProfile {
  id: string;
  user_id: string;
  full_name: string;
  whatsapp: string | null;
  tier: MemberTier;
  is_approved: boolean;
  created_at: string;
  updated_at: string;
  subscription_started_at?: string | null;
  subscription_expires_at?: string | null;
  subscription_status?: string | null;
  auto_downgraded_at?: string | null;
  previous_tier?: MemberTier | null;
}

export function useMemberAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      fetchProfile();
    } else {
      setProfile(null);
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('member_profiles')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();
    
    if (!error && data) {
      setProfile(data as unknown as MemberProfile);
    }
  };

  const register = async (email: string, password: string, fullName: string, whatsapp?: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin + '/member/login',
        data: { full_name: fullName, whatsapp: whatsapp || null },
      },
    });

    if (error) {
      toast({ title: 'Gagal mendaftar', description: error.message, variant: 'destructive' });
      return false;
    }

    // Update member profile with whatsapp if provided
    if (data.user && whatsapp) {
      await supabase
        .from('member_profiles')
        .update({ whatsapp, full_name: fullName })
        .eq('user_id', data.user.id);
    }

    toast({ title: 'Registrasi berhasil!', description: 'Silakan cek email untuk verifikasi akun.' });
    return true;
  };

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast({ title: 'Gagal login', description: error.message, variant: 'destructive' });
      return false;
    }
    return true;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    navigate('/member/login');
  };

  return { user, session, profile, loading, register, login, logout, fetchProfile };
}
