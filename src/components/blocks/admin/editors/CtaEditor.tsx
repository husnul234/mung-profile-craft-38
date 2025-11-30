import { FormControl, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UseFormReturn } from 'react-hook-form';

interface CtaEditorProps {
  form: UseFormReturn<any>;
}

export function CtaEditor({ form }: CtaEditorProps) {
  const content = form.watch('content') || {};

  const updateContent = (key: string, value: any) => {
    form.setValue('content', { ...content, [key]: value });
  };

  return (
    <div className="space-y-4">
      <FormItem>
        <FormLabel>Heading</FormLabel>
        <FormControl>
          <Input
            value={content.heading || ''}
            onChange={(e) => updateContent('heading', e.target.value)}
            placeholder="Judul CTA menarik..."
          />
        </FormControl>
      </FormItem>

      <FormItem>
        <FormLabel>Subheading</FormLabel>
        <FormControl>
          <Textarea
            value={content.subheading || ''}
            onChange={(e) => updateContent('subheading', e.target.value)}
            placeholder="Deskripsi singkat..."
            rows={2}
          />
        </FormControl>
      </FormItem>

      <FormItem>
        <FormLabel>Button Text</FormLabel>
        <FormControl>
          <Input
            value={content.button_text || ''}
            onChange={(e) => updateContent('button_text', e.target.value)}
            placeholder="Daftar Sekarang"
          />
        </FormControl>
      </FormItem>

      <FormItem>
        <FormLabel>Button URL</FormLabel>
        <FormControl>
          <Input
            value={content.button_url || ''}
            onChange={(e) => updateContent('button_url', e.target.value)}
            placeholder="https://..."
          />
        </FormControl>
      </FormItem>

      <FormItem>
        <FormLabel>Button Style</FormLabel>
        <Select
          value={content.button_style || 'primary'}
          onValueChange={(value) => updateContent('button_style', value)}
        >
          <FormControl>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            <SelectItem value="primary">Primary</SelectItem>
            <SelectItem value="secondary">Secondary</SelectItem>
            <SelectItem value="outline">Outline</SelectItem>
          </SelectContent>
        </Select>
      </FormItem>

      <FormItem>
        <FormLabel>Background Color</FormLabel>
        <FormControl>
          <Input
            value={content.background_color || ''}
            onChange={(e) => updateContent('background_color', e.target.value)}
            placeholder="hsl(var(--primary)) atau linear-gradient(...)"
          />
        </FormControl>
      </FormItem>
    </div>
  );
}
