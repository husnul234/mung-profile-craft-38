import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';
import { useAffiliateExternalLinks } from '@/hooks/useAffiliateExternalLinks';

export function AffiliateExternalLinksCard() {
  const { data: links } = useAffiliateExternalLinks();
  if (!links?.length) return null;

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <ExternalLink className="w-4 h-4 text-primary" /> Link Affiliate Eksternal
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {links.map(l => (
          <a
            key={l.id}
            href={l.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-3 p-3 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
          >
            <ExternalLink className="w-4 h-4 mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm break-words">{l.label}</p>
              {l.description && <p className="text-xs opacity-90 mt-0.5 break-words">{l.description}</p>}
            </div>
          </a>
        ))}
      </CardContent>
    </Card>
  );
}
