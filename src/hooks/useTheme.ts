import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type Theme = 'purple' | 'blue' | 'green' | 'orange' | 'pink' | 'dark-blue' | 'dark-grey' | 'light-clean';

export const themeGradients: Record<Theme, string> = {
  purple: 'linear-gradient(to right, #1A2B64, #3C1E6E)',
  blue: 'linear-gradient(to right, #0F2C59, #1A5F7A)',
  green: 'linear-gradient(to right, #1B4D3E, #2D6A4F)',
  orange: 'linear-gradient(to right, #7C2D12, #C2410C)',
  pink: 'linear-gradient(to right, #701A75, #BE185D)',
  'dark-blue': 'linear-gradient(to right, #1e3a8a, #1e40af)',
  'dark-grey': 'linear-gradient(to right, #1f2937, #374151)',
  'light-clean': '#f8fafc',
};

export const useTheme = () => {
  const [theme, setTheme] = useState<Theme>('dark-blue');
  const [isLoading, setIsLoading] = useState(true);

  // Apply theme class to document
  const applyThemeClass = (themeName: Theme) => {
    // Remove all theme classes
    document.documentElement.classList.remove('dark', 'dark-blue', 'dark-grey', 'light-clean');
    
    // Add the appropriate theme class
    if (themeName === 'light-clean') {
      document.documentElement.classList.add('light-clean');
    } else {
      // All other themes are dark themes -> guarantee 'dark' class is present for Tailwind & Typography
      document.documentElement.classList.add('dark');
      if (themeName === 'dark-grey') {
        document.documentElement.classList.add('dark-grey');
      } else {
        document.documentElement.classList.add('dark-blue');
      }
    }
    
    // Set background gradient
    document.body.style.background = themeGradients[themeName] || themeGradients['dark-blue'];
  };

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
          applyThemeClass(savedTheme);
        } else {
          // Default theme
          applyThemeClass('dark-blue');
        }
      } catch (error) {
        console.error('Error loading theme:', error);
        applyThemeClass('dark-blue');
      } finally {
        setIsLoading(false);
      }
    };

    loadTheme();
  }, []);

  // Save theme to database when changed
  const updateTheme = async (newTheme: Theme) => {
    setTheme(newTheme);
    applyThemeClass(newTheme);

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
