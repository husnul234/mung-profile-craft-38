import { FormControl, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';
import { UseFormReturn } from 'react-hook-form';

interface ButtonEditorProps {
  form: UseFormReturn<any>;
}

export function ButtonEditor({ form }: ButtonEditorProps) {
  const content = form.watch('content') || { buttons: [], alignment: 'center' };
  const buttons = content.buttons || [];

  const updateContent = (key: string, value: any) => {
    form.setValue('content', { ...content, [key]: value });
  };

  const updateButtons = (newButtons: any[]) => {
    updateContent('buttons', newButtons);
  };

  const addButton = () => {
    updateButtons([...buttons, { text: '', url: '', style: 'default', icon: '' }]);
  };

  const removeButton = (index: number) => {
    updateButtons(buttons.filter((_: any, i: number) => i !== index));
  };

  const updateButton = (index: number, key: string, value: any) => {
    const newButtons = [...buttons];
    newButtons[index] = { ...newButtons[index], [key]: value };
    updateButtons(newButtons);
  };

  return (
    <div className="space-y-4">
      <FormItem>
        <FormLabel>Alignment</FormLabel>
        <Select
          value={content.alignment || 'center'}
          onValueChange={(value) => updateContent('alignment', value)}
        >
          <FormControl>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            <SelectItem value="left">Left</SelectItem>
            <SelectItem value="center">Center</SelectItem>
            <SelectItem value="right">Right</SelectItem>
          </SelectContent>
        </Select>
      </FormItem>

      {buttons.map((button: any, index: number) => (
        <div key={index} className="p-4 border rounded-lg space-y-3">
          <div className="flex items-center justify-between">
            <FormLabel>Button {index + 1}</FormLabel>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeButton(index)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
          <FormItem>
            <FormLabel>Text</FormLabel>
            <FormControl>
              <Input
                value={button.text || ''}
                onChange={(e) => updateButton(index, 'text', e.target.value)}
              />
            </FormControl>
          </FormItem>
          <FormItem>
            <FormLabel>URL</FormLabel>
            <FormControl>
              <Input
                value={button.url || ''}
                onChange={(e) => updateButton(index, 'url', e.target.value)}
              />
            </FormControl>
          </FormItem>
          <FormItem>
            <FormLabel>Style</FormLabel>
            <Select
              value={button.style || 'default'}
              onValueChange={(value) => updateButton(index, 'style', value)}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="default">Default</SelectItem>
                <SelectItem value="secondary">Secondary</SelectItem>
                <SelectItem value="outline">Outline</SelectItem>
                <SelectItem value="ghost">Ghost</SelectItem>
              </SelectContent>
            </Select>
          </FormItem>
          <FormItem>
            <FormLabel>Icon (Lucide name)</FormLabel>
            <FormControl>
              <Input
                value={button.icon || ''}
                onChange={(e) => updateButton(index, 'icon', e.target.value)}
                placeholder="ArrowRight"
              />
            </FormControl>
          </FormItem>
        </div>
      ))}
      <Button type="button" variant="outline" onClick={addButton} className="w-full">
        <Plus className="w-4 h-4 mr-2" />
        Tambah Button
      </Button>
    </div>
  );
}
