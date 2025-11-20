import { useState, useEffect } from 'react';

export type Theme = 'purple' | 'blue' | 'green' | 'orange' | 'pink';

export const themeGradients: Record<Theme, string> = {
  purple: 'linear-gradient(to right, #1A2B64, #3C1E6E)',
  blue: 'linear-gradient(to right, #0F2C59, #1A5F7A)',
  green: 'linear-gradient(to right, #1B4D3E, #2D6A4F)',
  orange: 'linear-gradient(to right, #7C2D12, #C2410C)',
  pink: 'linear-gradient(to right, #701A75, #BE185D)',
};

export const useTheme = () => {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('app-theme');
    return (saved as Theme) || 'purple';
  });

  useEffect(() => {
    document.body.style.background = themeGradients[theme];
    localStorage.setItem('app-theme', theme);
  }, [theme]);

  return { theme, setTheme };
};
