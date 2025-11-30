import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface LayoutPreference {
  style: string;
  enable_block_system: boolean;
}

export function useLayoutPreferences() {
  const [preferences, setPreferences] = useState<LayoutPreference | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPreferences();
  }, []);

  const fetchPreferences = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('layout_preferences')
        .select('preference_value')
        .eq('preference_key', 'default_layout')
        .single();

      if (error) throw error;
      
      if (data?.preference_value && typeof data.preference_value === 'object') {
        const value = data.preference_value as Record<string, unknown>;
        setPreferences({
          style: (value.style as string) || 'default',
          enable_block_system: Boolean(value.enable_block_system),
        });
      } else {
        setPreferences({ style: 'default', enable_block_system: false });
      }
    } catch (err) {
      console.error('Error fetching layout preferences:', err);
      // Default to static layout on error
      setPreferences({ style: 'default', enable_block_system: false });
    } finally {
      setLoading(false);
    }
  };

  const updatePreference = async (enableBlockSystem: boolean) => {
    try {
      const { error } = await supabase
        .from('layout_preferences')
        .upsert({
          preference_key: 'default_layout',
          preference_value: {
            style: preferences?.style || 'default',
            enable_block_system: enableBlockSystem,
          },
        }, {
          onConflict: 'preference_key'
        });

      if (error) throw error;
      
      await fetchPreferences();
      return true;
    } catch (err) {
      console.error('Error updating layout preference:', err);
      return false;
    }
  };

  return { preferences, loading, refetch: fetchPreferences, updatePreference };
}
