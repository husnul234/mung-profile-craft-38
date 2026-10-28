import { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import NotFound from './NotFound';
import { isReservedSlug } from '@/lib/reservedSlugs';

export default function PublicHtmlPage() {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const [state, setState] = useState<'loading' | 'notfound' | 'ok'>('loading');
  const [html, setHtml] = useState('');
  const [title, setTitle] = useState('');

  useEffect(() => {
    if (!slug || isReservedSlug(slug)) {
      setState('notfound');
      return;
    }

    (async () => {
      const { data, error } = await supabase
        .from('member_html_pages')
        .select('id, html_content, title, is_published, view_count')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();

      if (error || !data) {
        setState('notfound');
        return;
      }
      setHtml(data.html_content);
      setTitle(data.title);
      setState('ok');
      document.title = `${data.title} · pakhusnul.id`;

      // If user came via legacy /p/:slug, seamlessly update URL to /:slug
      if (location.pathname.startsWith('/p/')) {
        navigate(`/${slug}`, { replace: true });
      }

      // fire-and-forget view increment via secure RPC
      supabase
        .rpc('increment_html_page_views', { p_page_id: data.id })
        .then(() => {});
    })();
  }, [slug, location.pathname, navigate]);

  if (state === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground">
        Memuat halaman...
      </div>
    );
  }

  if (state === 'notfound') {
    return <NotFound />;
  }

  return (
    <div className="min-h-screen w-full bg-white">
      <iframe
        title={title}
        srcDoc={html}
        allow="camera; microphone; fullscreen"
        sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
        className="w-full min-h-screen border-0 block"
        style={{ height: '100vh' }}
      />
    </div>
  );
}
