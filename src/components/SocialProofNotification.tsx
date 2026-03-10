import { useEffect, useRef } from 'react';
import { toast } from '@/hooks/use-toast';
import { useSocialProofSettings } from '@/hooks/useSocialProof';

interface SocialProofNotificationProps {
  context: 'landing' | 'member';
}

export const SocialProofNotification = ({ context }: SocialProofNotificationProps) => {
  const { data: settings } = useSocialProofSettings();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!settings) return;
    if (!settings.is_active) return;
    if (context === 'landing' && !settings.show_on_landing) return;
    if (context === 'member' && !settings.show_on_member) return;
    if (!settings.names?.length || !settings.products?.length) return;

    const getRandom = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

    const getInterval = () => {
      const min = (settings.min_interval_seconds || 15) * 1000;
      const max = (settings.max_interval_seconds || 45) * 1000;
      return Math.floor(Math.random() * (max - min + 1)) + min;
    };

    const showNotification = () => {
      const name = getRandom(settings.names);
      const product = getRandom(settings.products);
      const title = (settings.message_template || '{name} baru saja membeli {product}')
        .replace('{name}', name)
        .replace('{product}', product);

      toast({
        title,
        description: settings.description || '',
        duration: settings.duration_ms || 4000,
        className: 'bg-green-600 text-white border-green-500',
      });
    };

    const scheduleNext = () => {
      timeoutRef.current = setTimeout(() => {
        showNotification();
        scheduleNext();
      }, getInterval());
    };

    const initialTimeout = setTimeout(() => {
      showNotification();
      scheduleNext();
    }, (settings.initial_delay_seconds || 10) * 1000);

    return () => {
      clearTimeout(initialTimeout);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [settings, context]);

  return null;
};
