import React from 'react';
import { Users } from 'lucide-react';
import { useServiceItems } from '@/hooks/useServices';
import { Skeleton } from './ui/skeleton';

export const GuruMahirCard = React.memo(() => {
  const { data: serviceItems, isLoading } = useServiceItems();
  const serviceItem = serviceItems[1];

  if (isLoading) {
    return <Skeleton className="w-full h-16 rounded-2xl" />;
  }

  const title = serviceItem?.title || 'Join Community';
  const description = serviceItem?.description || 'Gabung WA Group AI Enthusiast';
  const link = serviceItem?.link || 'https://chat.whatsapp.com/Gd1kYkjGXrXG3tWVSoJU8W';

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.03] backdrop-blur-md border border-white/[0.08] hover:bg-white/[0.06] hover:border-white/[0.15] hover:-translate-y-[2px] hover:shadow-lg hover:shadow-emerald-500/5 transition-all duration-300 group"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0">
          <Users className="w-4 h-4 text-blue-400" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-white">{title}</h3>
          <p className="text-xs text-slate-400">{description}</p>
        </div>
      </div>
      <span className="px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-semibold flex-shrink-0 ml-3 group-hover:bg-emerald-500/30 transition-colors">
        Join
      </span>
    </a>
  );
});

GuruMahirCard.displayName = 'GuruMahirCard';
export default GuruMahirCard;
