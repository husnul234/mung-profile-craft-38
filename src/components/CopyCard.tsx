import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CopyCardProps {
  title: string;
  content: string;
}

export const CopyCard = React.memo(({ title, content }: CopyCardProps) => {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast({
        title: "Teks berhasil disalin!",
        duration: 2000,
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast({
        title: "Gagal menyalin teks",
        variant: "destructive",
        duration: 2000,
      });
    }
  };

  return (
    <div className="bg-card/80 md:bg-card/60 md:backdrop-blur-sm rounded-lg p-4 border border-border/40">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-foreground font-medium text-sm">{title}</h4>
        <button
          onClick={handleCopy}
          className="flex items-center space-x-1 bg-primary hover:bg-primary/90 text-primary-foreground px-3 py-1 rounded text-xs transition-colors duration-200"
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Tersalin' : 'Salin'}</span>
        </button>
      </div>
      <div className="bg-muted/50 rounded p-3 max-h-32 overflow-y-auto">
        <p className="text-muted-foreground text-xs whitespace-pre-wrap">{content}</p>
      </div>
    </div>
  );
});

export default CopyCard;