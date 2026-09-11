import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

export default function PublicHtmlPage() {
  const { slug } = useParams<{ slug: string }>();
  const [state, setState] = useState<'loading' | 'notfound' | 'ok'>('loading');
  const [html, setHtml] = useState('');
  const [title, setTitle] = useState('');

  useEffect(() => {
    if (!slug) return;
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

      // fire-and-forget view increment
      supabase
        .from('member_html_pages')
        .update({ view_count: (data.view_count ?? 0) + 1 })
        .eq('id', data.id)
        .then(() => {});
    })();
  }, [slug]);

  if (state === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground">
        Memuat halaman...
      </div>
    );
  }

  if (state === 'notfound') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-center px-4">
        <h1 className="text-3xl font-bold mb-2">404</h1>
        <p className="text-muted-foreground">Halaman tidak ditemukan atau belum dipublish.</p>
        <a href="/" className="mt-4 text-primary underline">Kembali ke pakhusnul.id</a>
      </div>
    );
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
