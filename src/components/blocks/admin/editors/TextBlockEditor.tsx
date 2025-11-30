import { useMemo } from 'react';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { UseFormReturn } from 'react-hook-form';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

interface TextBlockEditorProps {
  form: UseFormReturn<any>;
}

export function TextBlockEditor({ form }: TextBlockEditorProps) {
  const modules = useMemo(() => ({
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      [{ 'font': [] }],
      [{ 'size': ['small', false, 'large', 'huge'] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'align': [] }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['blockquote', 'code-block'],
      ['link', 'image', 'video'],
      ['clean']
    ],
  }), []);

  const formats = [
    'header', 'font', 'size',
    'bold', 'italic', 'underline', 'strike',
    'color', 'background',
    'align',
    'list', 'bullet',
    'blockquote', 'code-block',
    'link', 'image', 'video'
  ];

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
              <ReactQuill
                theme="snow"
                value={field.value || ''}
                onChange={handleChange}
                modules={modules}
                formats={formats}
                className="bg-background rounded-lg border border-border"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
