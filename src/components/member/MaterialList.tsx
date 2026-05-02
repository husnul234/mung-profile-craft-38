import { FileText, Link2, FileSignature, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Item = {
  id: string;
  title: string;
  description?: string | null;
  material_type: string;
  file_url?: string | null;
  external_url?: string | null;
  content?: string | null;
};

const iconFor = (t: string) => t === 'link' ? Link2 : t === 'text' ? FileSignature : FileText;

export const MaterialList = ({ items, emptyText = 'Belum ada materi.' }: { items: Item[]; emptyText?: string }) => {
  if (items.length === 0) {
    return <p className="text-xs text-muted-foreground italic py-2">{emptyText}</p>;
  }
  return (
    <div className="space-y-2">
      {items.map(m => {
        const Icon = iconFor(m.material_type);
        const url = m.file_url || m.external_url;
        return (
          <div key={m.id} className="border rounded-lg p-3 flex items-start gap-3">
            <Icon className="w-4 h-4 text-primary mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{m.title}</p>
              {m.description && <p className="text-xs text-muted-foreground mt-0.5">{m.description}</p>}
              {m.content && <p className="text-xs whitespace-pre-wrap mt-1">{m.content}</p>}
              {url && (
                <Button asChild size="sm" variant="outline" className="mt-2 h-7">
                  <a href={url} target="_blank" rel="noreferrer">
                    <Download className="w-3 h-3 mr-1" />
                    {m.material_type === 'link' ? 'Buka Link' : 'Download'}
                  </a>
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
