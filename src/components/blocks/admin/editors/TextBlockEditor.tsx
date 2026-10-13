import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { UseFormReturn } from 'react-hook-form';
import { RichTextEditor } from '@/components/RichTextEditor';

interface TextBlockEditorProps {
  form: UseFormReturn<any>;
}

export function TextBlockEditor({ form }: TextBlockEditorProps) {
  const handleChange = (content: string) => {
    form.setValue('content.html', content);
  };

  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="content.html"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Konten Teks (Rich Text Editor)</FormLabel>
            <FormControl>
              <div className="bg-background rounded-lg border border-border">
                <RichTextEditor
                  content={field.value || ''}
                  onChange={handleChange}
                  placeholder="Tuliskan konten teks di sini..."
                />
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
