import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { UseFormReturn } from 'react-hook-form';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Code } from 'lucide-react';

interface CustomHtmlEditorProps {
  form: UseFormReturn<any>;
}

export function CustomHtmlEditor({ form }: CustomHtmlEditorProps) {
  return (
    <div className="space-y-4">
      <Alert>
        <Code className="h-4 w-4" />
        <AlertDescription>
          Masukkan HTML custom Anda. Pastikan kode HTML valid dan aman.
        </AlertDescription>
      </Alert>
      
      <FormField
        control={form.control}
        name="content.html"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Kode HTML</FormLabel>
            <FormControl>
              <Textarea 
                placeholder='<div class="custom-content"><h2>Judul</h2><p>Konten Anda di sini...</p></div>' 
                className="font-mono text-sm min-h-[300px]"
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
