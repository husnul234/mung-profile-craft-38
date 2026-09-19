import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface WorkshopItem {
  id: string;
  title: string;
  description: string | null;
  icon: string | null;
  url: string | null;
  password: string | null;
  type: string;
  image_url: string | null;
  is_locked: boolean;
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Mengubah URL umum atau Google Drive file URL menjadi link gambar direct thumbnail yang bisa di-render browser
 */
export function resolveImageUrl(url?: string | null, fallback = '/workshop-images/slide-1.jpeg'): string {
  if (!url || typeof url !== 'string' || !url.trim()) return fallback;
  const trimmed = url.trim();

  // Deteksi Google Drive link
  const driveMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/) || trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) {
    return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1200`;
  }

  return trimmed;
}

export function getGalleryImageUrl(item: { image_url?: string | null; url?: string | null }, fallback = '/workshop-images/slide-1.jpeg'): string {
  const target = (item.image_url && item.image_url.trim() !== '') ? item.image_url : item.url;
  return resolveImageUrl(target, fallback);
}

export const useWorkshopItems = (type?: 'training' | 'gallery') => {
  const query = useQuery({
    queryKey: ['workshop-items', type || 'all'],
    queryFn: async () => {
      let queryBuilder = supabase
        .from('workshop_items')
        .select('*')
        .eq('is_active', true)
        .order('order_index');
      
      if (type) {
        queryBuilder = queryBuilder.eq('type', type);
      }
      
      const { data, error } = await queryBuilder;
      
      if (error) throw error;
      return data as WorkshopItem[];
    },
  });

  // Filter by type for convenience
  const trainingItems = query.data?.filter(item => item.type === 'training') || [];
  const galleryItems = query.data?.filter(item => item.type === 'gallery') || [];

  return {
    ...query,
    trainingItems,
    galleryItems,
  };
};
