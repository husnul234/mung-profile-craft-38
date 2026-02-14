import { Palette, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export type Theme = 'purple' | 'blue' | 'green' | 'orange' | 'pink' | 'dark-blue' | 'dark-grey' | 'light-clean';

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
  { name: 'Dark Blue Gradient', value: 'dark-blue' as Theme, gradient: 'from-blue-900 to-blue-700' },
  { name: 'Dark Grey', value: 'dark-grey' as Theme, gradient: 'from-gray-800 to-gray-600' },
  { name: 'Light Clean', value: 'light-clean' as Theme, gradient: 'from-gray-100 to-white' },
];

export const ThemeSelector = ({ currentTheme, onThemeChange }: ThemeSelectorProps) => {
  const currentThemeName = themes.find(t => t.value === currentTheme)?.name || 'Purple Gradient';
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <Palette className="h-4 w-4" />
          <span className="hidden sm:inline">{currentThemeName}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Pilih Tema</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {themes.map((theme) => (
          <DropdownMenuItem
            key={theme.value}
            onClick={() => onThemeChange(theme.value)}
            className="cursor-pointer"
          >
            <div className="flex items-center gap-3 w-full">
              <div className={`w-6 h-6 rounded bg-gradient-to-r ${theme.gradient} flex-shrink-0`} />
              <span className="flex-1">{theme.name}</span>
              {currentTheme === theme.value && (
                <Check className="h-4 w-4 text-primary" />
              )}
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
