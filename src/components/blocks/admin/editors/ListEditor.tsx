import { FormControl, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';
import { UseFormReturn } from 'react-hook-form';

interface ListEditorProps {
  form: UseFormReturn<any>;
}

export function ListEditor({ form }: ListEditorProps) {
  const content = form.watch('content') || { items: [], list_style: 'bullet' };
  const items = content.items || [];

  const updateContent = (key: string, value: any) => {
    form.setValue('content', { ...content, [key]: value });
  };

  const updateItems = (newItems: any[]) => {
    updateContent('items', newItems);
  };

  const addItem = () => {
    updateItems([...items, { text: '' }]);
  };

  const removeItem = (index: number) => {
    updateItems(items.filter((_: any, i: number) => i !== index));
  };

  const updateItem = (index: number, value: string) => {
    const newItems = [...items];
    newItems[index] = { text: value };
    updateItems(newItems);
  };

  return (
    <div className="space-y-4">
      <FormItem>
        <FormLabel>List Style</FormLabel>
        <Select
          value={content.list_style || 'bullet'}
          onValueChange={(value) => updateContent('list_style', value)}
        >
          <FormControl>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            <SelectItem value="bullet">Bullet</SelectItem>
            <SelectItem value="number">Number</SelectItem>
            <SelectItem value="check">Check</SelectItem>
            <SelectItem value="none">None</SelectItem>
          </SelectContent>
        </Select>
      </FormItem>

      {items.map((item: any, index: number) => (
        <div key={index} className="flex gap-2">
          <FormItem className="flex-1">
            <FormControl>
              <Input
                value={item.text || ''}
                onChange={(e) => updateItem(index, e.target.value)}
                placeholder={`Item ${index + 1}`}
              />
            </FormControl>
          </FormItem>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => removeItem(index)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" onClick={addItem} className="w-full">
        <Plus className="w-4 h-4 mr-2" />
        Tambah Item
      </Button>
    </div>
  );
}
