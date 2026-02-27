import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { User, Session } from '@supabase/supabase-js';

interface LmsStudent {
  id: string;
  user_id: string;
  full_name: string;
  whatsapp: string | null;
  is_approved: boolean;
  created_at: string;
  updated_at: string;
}

export function useLmsAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<LmsStudent | null>(null);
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
      .from('lms_students')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!error && data) {
      setProfile(data as unknown as LmsStudent);
    }
  };

  const register = async (email: string, password: string, fullName: string, whatsapp?: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin + '/lms/login',
      },
    });

    if (error) {
      toast({ title: 'Gagal mendaftar', description: error.message, variant: 'destructive' });
      return false;
    }

    // Insert lms_students profile directly
    if (data.user) {
      const { error: profileError } = await supabase
        .from('lms_students')
        .insert({ user_id: data.user.id, full_name: fullName, whatsapp: whatsapp || null });

      if (profileError) {
        console.error('Failed to create LMS student profile:', profileError);
      }
    }

    toast({ title: 'Registrasi berhasil!', description: 'Silakan cek email untuk verifikasi akun.' });
    return true;
  };

  const login = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast({ title: 'Gagal login', description: error.message, variant: 'destructive' });
      return false;
    }

    // Check if this user has an lms_students profile
    const { data: studentProfile } = await supabase
      .from('lms_students')
      .select('id')
      .eq('user_id', data.user.id)
      .maybeSingle();

    if (!studentProfile) {
      await supabase.auth.signOut();
      toast({ title: 'Akses ditolak', description: 'Akun Anda tidak terdaftar sebagai siswa LMS.', variant: 'destructive' });
      return false;
    }

    return true;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    navigate('/lms/login');
  };

  return { user, session, profile, loading, register, login, logout, fetchProfile };
}
