import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { UseFormReturn } from 'react-hook-form';

interface VideoEditorProps {
  form: UseFormReturn<any>;
}

export function VideoEditor({ form }: VideoEditorProps) {
  const content = form.watch('content') || {};

  const updateContent = (key: string, value: any) => {
    form.setValue('content', { ...content, [key]: value });
  };

  return (
    <div className="space-y-4">
      <FormItem>
        <FormLabel>Video URL</FormLabel>
        <FormControl>
          <Input
            placeholder="https://youtube.com/watch?v=..."
            value={content.video_url || ''}
            onChange={(e) => updateContent('video_url', e.target.value)}
          />
        </FormControl>
        <FormMessage />
      </FormItem>

      <FormItem>
        <FormLabel>Aspect Ratio</FormLabel>
        <Select
          value={content.aspect_ratio || '16:9'}
          onValueChange={(value) => updateContent('aspect_ratio', value)}
        >
          <FormControl>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            <SelectItem value="16:9">16:9 (Widescreen)</SelectItem>
            <SelectItem value="4:3">4:3 (Standard)</SelectItem>
            <SelectItem value="1:1">1:1 (Square)</SelectItem>
            <SelectItem value="9:16">9:16 (Vertical)</SelectItem>
          </SelectContent>
        </Select>
      </FormItem>

      <FormItem className="flex items-center justify-between">
        <FormLabel>Autoplay</FormLabel>
        <FormControl>
          <Switch
            checked={content.autoplay || false}
            onCheckedChange={(checked) => updateContent('autoplay', checked)}
          />
        </FormControl>
      </FormItem>

      <FormItem className="flex items-center justify-between">
        <FormLabel>Show Controls</FormLabel>
        <FormControl>
          <Switch
            checked={content.show_controls !== false}
            onCheckedChange={(checked) => updateContent('show_controls', checked)}
          />
        </FormControl>
      </FormItem>
    </div>
  );
}
