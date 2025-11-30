import { FormControl, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UseFormReturn } from 'react-hook-form';

interface SpacerEditorProps {
  form: UseFormReturn<any>;
}

export function SpacerEditor({ form }: SpacerEditorProps) {
  const content = form.watch('content') || { height: 'md' };

  const updateContent = (key: string, value: any) => {
    form.setValue('content', { ...content, [key]: value });
  };

  return (
    <div className="space-y-4">
      <FormItem>
        <FormLabel>Height</FormLabel>
        <Select
          value={content.height || 'md'}
          onValueChange={(value) => updateContent('height', value)}
        >
          <FormControl>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            <SelectItem value="sm">Small (2rem)</SelectItem>
            <SelectItem value="md">Medium (4rem)</SelectItem>
            <SelectItem value="lg">Large (6rem)</SelectItem>
            <SelectItem value="xl">Extra Large (8rem)</SelectItem>
            <SelectItem value="custom">Custom</SelectItem>
          </SelectContent>
        </Select>
      </FormItem>

      {content.height === 'custom' && (
        <FormItem>
          <FormLabel>Custom Height</FormLabel>
          <FormControl>
            <Input
              value={content.custom_height || ''}
              onChange={(e) => updateContent('custom_height', e.target.value)}
              placeholder="100px"
            />
          </FormControl>
        </FormItem>
      )}
    </div>
  );
}
