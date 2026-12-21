import { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import NotFound from './NotFound';
import { isReservedSlug } from '@/lib/reservedSlugs';

// Sisipkan <base target="_top"> agar link di dalam HTML Page (termasuk CTA
// tanpa atribut target) menavigasi jendela utama, bukan terjebak di iframe.
// Meta viewport ditambah hanya bila halaman belum punya, agar tampilan HP
// tidak blank/ter-zoom. Isi & desain halaman tidak diubah.
function prepareHtml(html: string): string {
  let out = html;
  const injections: string[] = [];
  if (!/<base[\s>]/i.test(out)) injections.push('<base target="_top">');
  if (!/name=["']viewport["']/i.test(out)) {
    injections.push('<meta name="viewport" content="width=device-width, initial-scale=1">');
  }
  if (injections.length === 0) return out;
  const head = out.match(/<head[^>]*>/i);
  if (head && head.index !== undefined) {
    const at = head.index + head[0].length;
    return out.slice(0, at) + injections.join('') + out.slice(at);
  }
  return injections.join('') + out;
}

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
    <div className="fixed inset-0 w-full bg-white" style={{ height: '100dvh' }}>
      <iframe
        title={title}
        srcDoc={prepareHtml(html)}
        allow="camera; microphone; fullscreen"
        sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
        className="block h-full w-full border-0"
      />
    </div>
  );
}
