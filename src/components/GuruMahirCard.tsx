import React from 'react';
import { Users } from 'lucide-react';
import { useServiceItems } from '@/hooks/useServices';
import { Skeleton } from './ui/skeleton';

export const GuruMahirCard = React.memo(() => {
  const { data: serviceItems, isLoading } = useServiceItems();
  const serviceItem = serviceItems[1];

  if (isLoading) {
    return <Skeleton className="w-full h-14 rounded-xl" />;
  }

  const title = serviceItem?.title || 'Join Community';
  const description = serviceItem?.description || 'Gabung WA Group AI Enthusiast';
  const link = serviceItem?.link || 'https://chat.whatsapp.com/Gd1kYkjGXrXG3tWVSoJU8W';

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="col-span-1 flex items-center gap-3 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 hover:bg-blue-500/15 transition-all duration-200 group"
    >
      <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
        <Users className="w-4 h-4 text-blue-400" />
      </div>
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-white truncate">{title}</h3>
        <p className="text-[10px] text-white/50 truncate">{description}</p>
      </div>
    </a>
  );
});

GuruMahirCard.displayName = 'GuruMahirCard';
export default GuruMahirCard;
