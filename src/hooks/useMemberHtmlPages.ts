import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { isReservedSlug } from '@/lib/reservedSlugs';

export interface MemberHtmlPage {
  id: string;
  user_id: string;
  slug: string;
  title: string;
  html_content: string;
  is_published: boolean;
  published_at: string | null;
  view_count: number;
  created_at: string;
  updated_at: string;
}

export type MemberTier = 'free' | 'premium' | 'vip';

export const DEFAULT_TIER_LIMITS: Record<MemberTier, number> = {
  free: 1,
  premium: 5,
  vip: Infinity,
};

/** @deprecated use useTierLimits() to get dynamic values from DB */
export const TIER_LIMITS = DEFAULT_TIER_LIMITS;

export function useTierLimits() {
  const [limits, setLimits] = useState<Record<MemberTier, number>>(DEFAULT_TIER_LIMITS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    supabase
      .from('html_page_tier_limits')
      .select('tier, max_pages')
      .then(({ data }) => {
        if (cancelled) return;
        if (data) {
          const next = { ...DEFAULT_TIER_LIMITS };
          (data as { tier: MemberTier; max_pages: number | null }[]).forEach((r) => {
            next[r.tier] = r.max_pages === null ? Infinity : r.max_pages;
          });
          setLimits(next);
        }
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { limits, loading };
}

const DEFAULT_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Halaman Baru</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 720px; margin: 2rem auto; padding: 1rem; line-height: 1.6; }
    h1 { color: #10b981; }
  </style>
</head>
<body>
  <h1>Halo Dunia 👋</h1>
  <p>Ini halaman HTML kamu. Edit sesukamu!</p>
</body>
</html>`;

function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  return base || 'page';
}

export function useMemberHtmlPages(userId: string | undefined) {
  const [pages, setPages] = useState<MemberHtmlPage[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchPages = useCallback(async () => {
    if (!userId) {
      setPages([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('member_html_pages')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) {
      toast({ title: 'Gagal memuat halaman', description: error.message, variant: 'destructive' });
    } else {
      setPages((data ?? []) as MemberHtmlPage[]);
    }
    setLoading(false);
  }, [userId, toast]);

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  const createPage = async (title: string): Promise<MemberHtmlPage | null> => {
    if (!userId) return null;
    let slug = slugify(title);
    if (isReservedSlug(slug)) {
      slug = `${slug}-page`;
    }
    // ensure uniqueness by suffix
    for (let i = 0; i < 5; i++) {
      const testSlug = i === 0 ? slug : `${slug}-${Math.random().toString(36).slice(2, 6)}`;
      if (isReservedSlug(testSlug)) continue;
      const { data: existing } = await supabase
        .from('member_html_pages')
        .select('id')
        .eq('slug', testSlug)
        .maybeSingle();
      if (!existing) {
        slug = testSlug;
        break;
      }
    }

    const { data, error } = await supabase
      .from('member_html_pages')
      .insert({
        user_id: userId,
        slug,
        title,
        html_content: DEFAULT_HTML,
      })
      .select()
      .single();

    if (error) {
      toast({ title: 'Gagal membuat halaman', description: error.message, variant: 'destructive' });
      return null;
    }
    toast({ title: 'Halaman berhasil dibuat!' });
    await fetchPages();
    return data as MemberHtmlPage;
  };

  const updatePage = async (id: string, patch: Partial<Pick<MemberHtmlPage, 'title' | 'html_content' | 'is_published' | 'slug'>>) => {
    const { error } = await supabase
      .from('member_html_pages')
      .update(patch)
      .eq('id', id);
    if (error) {
      toast({ title: 'Gagal menyimpan', description: error.message, variant: 'destructive' });
      return false;
    }
    await fetchPages();
    return true;
  };

  const deletePage = async (id: string) => {
    const { error } = await supabase.from('member_html_pages').delete().eq('id', id);
    if (error) {
      toast({ title: 'Gagal menghapus', description: error.message, variant: 'destructive' });
      return false;
    }
    toast({ title: 'Halaman dihapus' });
    await fetchPages();
    return true;
  };

  return { pages, loading, createPage, updatePage, deletePage, refetch: fetchPages };
}

export { slugify };
