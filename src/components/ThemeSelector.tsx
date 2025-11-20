import { Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export type Theme = 'purple' | 'blue' | 'green' | 'orange' | 'pink';

interface ThemeSelectorProps {
  currentTheme: Theme;
  onThemeChange: (theme: Theme) => void;
}

const themes = [
  { name: 'Purple Gradient', value: 'purple' as Theme, gradient: 'from-purple-600 to-indigo-600' },
  { name: 'Blue Ocean', value: 'blue' as Theme, gradient: 'from-blue-600 to-cyan-600' },
  { name: 'Forest Green', value: 'green' as Theme, gradient: 'from-green-600 to-emerald-600' },
  { name: 'Sunset Orange', value: 'orange' as Theme, gradient: 'from-orange-600 to-red-600' },
  { name: 'Pink Dream', value: 'pink' as Theme, gradient: 'from-pink-600 to-rose-600' },
];

export const ThemeSelector = ({ currentTheme, onThemeChange }: ThemeSelectorProps) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="fixed top-4 right-4 z-50 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white"
        >
          <Palette className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {themes.map((theme) => (
          <DropdownMenuItem
            key={theme.value}
            onClick={() => onThemeChange(theme.value)}
            className="cursor-pointer"
          >
            <div className="flex items-center gap-3 w-full">
              <div className={`w-6 h-6 rounded bg-gradient-to-r ${theme.gradient}`} />
              <span className={currentTheme === theme.value ? 'font-semibold' : ''}>
                {theme.name}
              </span>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
