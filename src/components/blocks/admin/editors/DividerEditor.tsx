import { FormControl, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UseFormReturn } from 'react-hook-form';

interface DividerEditorProps {
  form: UseFormReturn<any>;
}

export function DividerEditor({ form }: DividerEditorProps) {
  const content = form.watch('content') || {};

  const updateContent = (key: string, value: any) => {
    form.setValue('content', { ...content, [key]: value });
  };

  return (
    <div className="space-y-4">
      <FormItem>
        <FormLabel>Style</FormLabel>
        <Select
          value={content.style || 'line'}
          onValueChange={(value) => updateContent('style', value)}
        >
          <FormControl>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            <SelectItem value="line">Line</SelectItem>
            <SelectItem value="dots">Dots</SelectItem>
            <SelectItem value="gradient">Gradient</SelectItem>
            <SelectItem value="space">Space (invisible)</SelectItem>
          </SelectContent>
        </Select>
      </FormItem>

      {content.style !== 'space' && (
        <>
          <FormItem>
            <FormLabel>Thickness</FormLabel>
            <Select
              value={content.thickness || 'thin'}
              onValueChange={(value) => updateContent('thickness', value)}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="thin">Thin</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="thick">Thick</SelectItem>
              </SelectContent>
            </Select>
          </FormItem>

          {content.style === 'line' && (
            <FormItem>
              <FormLabel>Color (HSL)</FormLabel>
              <FormControl>
                <Input
                  value={content.color || ''}
                  onChange={(e) => updateContent('color', e.target.value)}
                  placeholder="hsl(var(--border))"
                />
              </FormControl>
            </FormItem>
          )}
        </>
      )}

      <FormItem>
        <FormLabel>Margin</FormLabel>
        <Select
          value={content.margin || 'md'}
          onValueChange={(value) => updateContent('margin', value)}
        >
          <FormControl>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            <SelectItem value="sm">Small</SelectItem>
            <SelectItem value="md">Medium</SelectItem>
            <SelectItem value="lg">Large</SelectItem>
          </SelectContent>
        </Select>
      </FormItem>
    </div>
  );
}
