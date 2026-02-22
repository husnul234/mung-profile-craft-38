import React, { useState } from 'react';
import { Send, MessageCircle } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { useAnalytics } from '@/hooks/useAnalytics';

export const CompactContactCard = React.memo(() => {
  const [message, setMessage] = useState('');
  const { trackClick } = useAnalytics();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      trackClick('contact_section', 'whatsapp_click', undefined, 'WhatsApp Message');
      const waUrl = `https://wa.me/6288228511309?text=${encodeURIComponent(message)}`;
      window.open(waUrl, '_blank');
      setMessage('');
    }
  };

  return (
    <BentoCard size="full" variant="default">
      <div className="flex items-center gap-2 mb-3">
        <MessageCircle className="w-4 h-4 text-emerald-400" />
        <h3 className="text-sm font-bold text-foreground">Hubungi Saya</h3>
      </div>
      
      <form onSubmit={handleSend} className="flex gap-2">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ketik pesan..."
          className="flex-1 bg-muted border border-border rounded-xl px-3 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-emerald-500/30 transition-colors"
        />
        <button
          type="submit"
          className="w-10 h-10 bg-emerald-600/80 hover:bg-emerald-600 text-white rounded-xl transition-colors flex items-center justify-center flex-shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </BentoCard>
  );
});

CompactContactCard.displayName = 'CompactContactCard';
export default CompactContactCard;
