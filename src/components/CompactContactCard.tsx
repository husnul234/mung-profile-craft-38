import React, { useState } from 'react';
import { Send, MessageCircle } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';

export const CompactContactCard = React.memo(() => {
  const [message, setMessage] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      const waUrl = `https://wa.me/6288228511309?text=${encodeURIComponent(message)}`;
      window.open(waUrl, '_blank');
      setMessage('');
    }
  };

  return (
    <BentoCard size="full" variant="accent">
      <div className="flex items-center gap-2 mb-2">
        <MessageCircle className="w-4 h-4 text-green-400" />
        <h3 className="text-sm font-medium text-white/90">Hubungi Saya</h3>
      </div>
      
      <form onSubmit={handleSend} className="flex gap-2">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ketik pesan..."
          className="flex-1 bg-white/[0.05] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-white/20"
        />
        <button
          type="submit"
          className="bg-green-600/80 hover:bg-green-600 text-white px-3 py-2 rounded-lg transition-colors flex items-center gap-1"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </BentoCard>
  );
});

CompactContactCard.displayName = 'CompactContactCard';

export default CompactContactCard;
