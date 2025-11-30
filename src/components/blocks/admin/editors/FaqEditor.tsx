import { FormControl, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';
import { UseFormReturn } from 'react-hook-form';

interface FaqEditorProps {
  form: UseFormReturn<any>;
}

export function FaqEditor({ form }: FaqEditorProps) {
  const content = form.watch('content') || { items: [] };
  const items = content.items || [];

  const updateItems = (newItems: any[]) => {
    form.setValue('content', { ...content, items: newItems });
  };

  const addItem = () => {
    updateItems([...items, { question: '', answer: '' }]);
  };

  const removeItem = (index: number) => {
    updateItems(items.filter((_: any, i: number) => i !== index));
  };

  const updateItem = (index: number, key: string, value: string) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [key]: value };
    updateItems(newItems);
  };

  return (
    <div className="space-y-4">
      {items.map((item: any, index: number) => (
        <div key={index} className="p-4 border rounded-lg space-y-3">
          <div className="flex items-center justify-between">
            <FormLabel>FAQ Item {index + 1}</FormLabel>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeItem(index)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
          <FormItem>
            <FormLabel>Pertanyaan</FormLabel>
            <FormControl>
              <Input
                value={item.question || ''}
                onChange={(e) => updateItem(index, 'question', e.target.value)}
                placeholder="Masukkan pertanyaan..."
              />
            </FormControl>
          </FormItem>
          <FormItem>
            <FormLabel>Jawaban</FormLabel>
            <FormControl>
              <Textarea
                value={item.answer || ''}
                onChange={(e) => updateItem(index, 'answer', e.target.value)}
                placeholder="Masukkan jawaban..."
                rows={3}
              />
            </FormControl>
          </FormItem>
        </div>
      ))}
      <Button type="button" variant="outline" onClick={addItem} className="w-full">
        <Plus className="w-4 h-4 mr-2" />
        Tambah FAQ
      </Button>
    </div>
  );
}
