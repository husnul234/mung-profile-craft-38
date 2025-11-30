import { FormControl, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { UseFormReturn } from 'react-hook-form';

interface EmbedEditorProps {
  form: UseFormReturn<any>;
}

export function EmbedEditor({ form }: EmbedEditorProps) {
  const content = form.watch('content') || {};

  const updateContent = (key: string, value: any) => {
    form.setValue('content', { ...content, [key]: value });
  };

  return (
    <div className="space-y-4">
      <FormItem>
        <FormLabel>Embed Code</FormLabel>
        <FormControl>
          <Textarea
            value={content.embed_code || ''}
            onChange={(e) => updateContent('embed_code', e.target.value)}
            placeholder="<iframe>...</iframe> atau embed code lainnya"
            rows={6}
          />
        </FormControl>
      </FormItem>

      <FormItem>
        <FormLabel>Height</FormLabel>
        <FormControl>
          <Input
            value={content.height || '400px'}
            onChange={(e) => updateContent('height', e.target.value)}
            placeholder="400px"
          />
        </FormControl>
      </FormItem>
    </div>
  );
}
