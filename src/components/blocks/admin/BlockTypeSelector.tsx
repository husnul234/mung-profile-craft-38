import { FileText, Grid3x3, Package, Presentation, Gift, Code, Image } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const blockTypes = [
  { value: 'text', label: 'Text Block', icon: FileText },
  { value: 'tools', label: 'Tools Section', icon: Grid3x3 },
  { value: 'products', label: 'Products', icon: Package },
  { value: 'workshops', label: 'Workshops', icon: Presentation },
  { value: 'resources', label: 'Free Resources', icon: Gift },
  { value: 'custom_html', label: 'Custom HTML', icon: Code },
  { value: 'image_gallery', label: 'Image Gallery', icon: Image },
];

interface BlockTypeSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

export function BlockTypeSelector({ value, onChange }: BlockTypeSelectorProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger>
        <SelectValue placeholder="Select block type" />
      </SelectTrigger>
      <SelectContent>
        {blockTypes.map((type) => {
          const Icon = type.icon;
          return (
            <SelectItem key={type.value} value={type.value}>
              <div className="flex items-center gap-2">
                <Icon className="w-4 h-4" />
                <span>{type.label}</span>
              </div>
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}
