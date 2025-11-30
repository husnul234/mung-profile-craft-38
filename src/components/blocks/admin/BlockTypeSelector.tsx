import { 
  FileText, Grid3x3, Package, Presentation, Gift, Code, Image,
  Video, HelpCircle, MessageSquare, Mail, Target, MousePointer,
  List, Globe, Minus, Space
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const blockTypes = [
  // Basic
  { value: 'text', label: 'Text Block', icon: FileText, category: 'Basic' },
  { value: 'plain_text', label: 'Plain Text', icon: FileText, category: 'Basic' },
  { value: 'image_gallery', label: 'Image Gallery', icon: Image, category: 'Basic' },
  { value: 'divider', label: 'Divider', icon: Minus, category: 'Basic' },
  { value: 'spacer', label: 'Spacer', icon: Space, category: 'Basic' },
  
  // Media
  { value: 'video', label: 'Video', icon: Video, category: 'Media' },
  { value: 'embed', label: 'Embed', icon: Globe, category: 'Media' },
  
  // Content
  { value: 'faq', label: 'FAQ/Accordion', icon: HelpCircle, category: 'Content' },
  { value: 'list', label: 'List', icon: List, category: 'Content' },
  { value: 'testimonial', label: 'Testimonial', icon: MessageSquare, category: 'Content' },
  
  // Action
  { value: 'cta', label: 'Call to Action', icon: Target, category: 'Action' },
  { value: 'button', label: 'Button', icon: MousePointer, category: 'Action' },
  { value: 'contact_form', label: 'Contact Form', icon: Mail, category: 'Action' },
  
  // Data
  { value: 'tools', label: 'Tools Section', icon: Grid3x3, category: 'Data' },
  { value: 'products', label: 'Products', icon: Package, category: 'Data' },
  { value: 'workshops', label: 'Workshops', icon: Presentation, category: 'Data' },
  { value: 'resources', label: 'Free Resources', icon: Gift, category: 'Data' },
  
  // Advanced
  { value: 'custom_html', label: 'Custom HTML', icon: Code, category: 'Advanced' },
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
