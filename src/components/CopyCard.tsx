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
    <div className="bg-white/[0.02] rounded-lg p-2.5 border border-white/[0.04]">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-white/70 font-medium text-xs">{title}</h4>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 bg-white/10 hover:bg-white/20 text-white/80 px-2 py-1 rounded text-[10px] transition-colors duration-200"
        >
          {copied ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
          <span>{copied ? 'Tersalin' : 'Salin'}</span>
        </button>
      </div>
      <div className="bg-white/[0.02] rounded p-2 max-h-24 overflow-y-auto">
        <p className="text-white/50 text-[10px] whitespace-pre-wrap leading-relaxed">{content}</p>
      </div>
    </div>
  );
});

export default CopyCard;