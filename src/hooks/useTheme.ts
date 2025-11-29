import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type Theme = 'purple' | 'blue' | 'green' | 'orange' | 'pink';

export const themeGradients: Record<Theme, string> = {
  purple: 'linear-gradient(to right, #1A2B64, #3C1E6E)',
  blue: 'linear-gradient(to right, #0F2C59, #1A5F7A)',
  green: 'linear-gradient(to right, #1B4D3E, #2D6A4F)',
  orange: 'linear-gradient(to right, #7C2D12, #C2410C)',
  pink: 'linear-gradient(to right, #701A75, #BE185D)',
};

export const useTheme = () => {
  const [theme, setTheme] = useState<Theme>('purple');
  const [isLoading, setIsLoading] = useState(true);

  // Load theme from database
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const { data, error } = await supabase
          .from('layout_preferences')
          .select('preference_value')
          .eq('preference_key', 'theme')
          .maybeSingle();

        if (!error && data) {
          const savedTheme = data.preference_value as Theme;
          setTheme(savedTheme);
          document.body.style.background = themeGradients[savedTheme];
        } else {
          // Default theme
          document.body.style.background = themeGradients.purple;
        }
      } catch (error) {
        console.error('Error loading theme:', error);
        document.body.style.background = themeGradients.purple;
      } finally {
        setIsLoading(false);
      }
    };

    loadTheme();
  }, []);

  // Save theme to database when changed
  const updateTheme = async (newTheme: Theme) => {
    setTheme(newTheme);
    document.body.style.background = themeGradients[newTheme];

    try {
      const { error } = await supabase
        .from('layout_preferences')
        .upsert(
          {
            preference_key: 'theme',
            preference_value: newTheme,
          },
          {
            onConflict: 'preference_key',
          }
        );

      if (error) {
        console.error('Error saving theme:', error);
      }
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  };

  return { theme, setTheme: updateTheme, isLoading };
};
