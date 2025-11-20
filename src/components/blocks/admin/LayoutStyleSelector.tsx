import { LayoutGrid, Rows3, Image, List } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

const layoutStyles = [
  {
    value: 'default',
    label: 'Default',
    description: 'Standard card layout',
    icon: Rows3,
  },
  {
    value: 'grid',
    label: 'Grid',
    description: 'Multi-column grid layout',
    icon: LayoutGrid,
  },
  {
    value: 'large_image',
    label: 'Large Image',
    description: 'Full-width image with text',
    icon: Image,
  },
  {
    value: 'compact',
    label: 'Compact',
    description: 'Minimal horizontal layout',
    icon: List,
  },
];

interface LayoutStyleSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

export function LayoutStyleSelector({ value, onChange }: LayoutStyleSelectorProps) {
  return (
    <RadioGroup value={value} onValueChange={onChange} className="grid grid-cols-2 gap-4">
      {layoutStyles.map((style) => {
        const Icon = style.icon;
        return (
          <div key={style.value}>
            <RadioGroupItem
              value={style.value}
              id={style.value}
              className="peer sr-only"
            />
            <Label
              htmlFor={style.value}
              className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
            >
              <Icon className="mb-3 h-6 w-6" />
              <div className="text-center">
                <div className="font-semibold">{style.label}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  {style.description}
                </div>
              </div>
            </Label>
          </div>
        );
      })}
    </RadioGroup>
  );
}
