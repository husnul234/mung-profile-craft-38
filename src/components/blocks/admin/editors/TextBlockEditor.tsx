import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { UseFormReturn } from 'react-hook-form';

interface TextBlockEditorProps {
  form: UseFormReturn<any>;
}

export function TextBlockEditor({ form }: TextBlockEditorProps) {
  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="content.text"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Konten Teks</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Masukkan konten teks di sini..." 
                className="min-h-[120px]"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      
      <FormField
        control={form.control}
        name="content.html"
        render={({ field }) => (
          <FormItem>
            <FormLabel>HTML (Opsional)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="<p>HTML tambahan (opsional)</p>" 
                className="font-mono text-sm min-h-[100px]"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
