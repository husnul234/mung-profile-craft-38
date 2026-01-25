import React from 'react';
import { Send, Users, ExternalLink } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { useServiceItems } from '@/hooks/useServices';
import { Skeleton } from './ui/skeleton';

export const GuruMahirCard = React.memo(() => {
  const { data: serviceItems, isLoading } = useServiceItems();
  
  // Get the second service item (Guru Mahir AI / Community)
  const serviceItem = serviceItems[1];

  if (isLoading) {
    return (
      <BentoCard size="full" variant="accent">
        <Skeleton className="w-full h-16" />
      </BentoCard>
    );
  }

  const title = serviceItem?.title || 'Guru Mahir AI';
  const description = serviceItem?.description || 'Gabung Group WA';
  const link = serviceItem?.link || 'https://chat.whatsapp.com/Gd1kYkjGXrXG3tWVSoJU8W';

  return (
    <BentoCard 
      size="full" 
      variant="accent"
      as="a"
      href={link}
      className="min-h-[70px]"
    >
      <div className="flex items-center justify-between h-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
            <Users className="w-5 h-5 text-green-400" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">{title}</h3>
            <p className="text-xs text-white/60">{description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-green-500/20 px-3 py-2 rounded-full">
          <Send className="w-3 h-3 text-green-400" />
          <span className="text-xs text-green-400 font-medium">Join Grup</span>
        </div>
      </div>
    </BentoCard>
  );
});

GuruMahirCard.displayName = 'GuruMahirCard';

export default GuruMahirCard;
