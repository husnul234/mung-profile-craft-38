import { useEffect, useState } from 'react';
import { useAnnouncements } from '@/hooks/useAnnouncements';
import { toast } from 'sonner';
import { X } from 'lucide-react';

export const AnnouncementPopup = () => {
  const { data: announcements } = useAnnouncements();
  const [shownIds, setShownIds] = useState<string[]>([]);

  useEffect(() => {
    if (!announcements || announcements.length === 0) return;

    announcements.forEach((announcement) => {
      // Skip if already shown in this session
      if (shownIds.includes(announcement.id)) return;

      // Show toast based on type
      const toastFunction = announcement.type === 'success' ? toast.success :
                           announcement.type === 'error' ? toast.error :
                           announcement.type === 'warning' ? toast.warning :
                           toast.info;

      toastFunction(announcement.title, {
        description: announcement.message,
        duration: 10000,
        action: {
          label: <X className="h-4 w-4" />,
          onClick: () => {},
        },
      });

      // Mark as shown
      setShownIds(prev => [...prev, announcement.id]);
    });
  }, [announcements, shownIds]);

  return null;
};
