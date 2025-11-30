import { FormControl, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UseFormReturn } from 'react-hook-form';

interface ContactFormEditorProps {
  form: UseFormReturn<any>;
}

export function ContactFormEditor({ form }: ContactFormEditorProps) {
  const content = form.watch('content') || { fields: ['name', 'email', 'message'] };

  const updateContent = (key: string, value: any) => {
    form.setValue('content', { ...content, [key]: value });
  };

  const toggleField = (field: string) => {
    const fields = content.fields || [];
    if (fields.includes(field)) {
      updateContent('fields', fields.filter((f: string) => f !== field));
    } else {
      updateContent('fields', [...fields, field]);
    }
  };

  const fieldOptions = [
    { value: 'name', label: 'Nama' },
    { value: 'email', label: 'Email' },
    { value: 'phone', label: 'Telepon' },
    { value: 'message', label: 'Pesan' },
  ];

  return (
    <div className="space-y-4">
      <FormItem>
        <FormLabel>Deskripsi</FormLabel>
        <FormControl>
          <Textarea
            value={content.description || ''}
            onChange={(e) => updateContent('description', e.target.value)}
            placeholder="Deskripsi singkat form..."
            rows={2}
          />
        </FormControl>
      </FormItem>

      <FormItem>
        <FormLabel>Field yang Ditampilkan</FormLabel>
        <div className="space-y-2">
          {fieldOptions.map((option) => (
            <div key={option.value} className="flex items-center space-x-2">
              <Checkbox
                checked={content.fields?.includes(option.value)}
                onCheckedChange={() => toggleField(option.value)}
              />
              <label className="text-sm">{option.label}</label>
            </div>
          ))}
        </div>
      </FormItem>

      <FormItem>
        <FormLabel>Submit Action</FormLabel>
        <Select
          value={content.submit_action || 'whatsapp'}
          onValueChange={(value) => updateContent('submit_action', value)}
        >
          <FormControl>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            <SelectItem value="whatsapp">WhatsApp</SelectItem>
            <SelectItem value="email">Email</SelectItem>
          </SelectContent>
        </Select>
      </FormItem>

      {content.submit_action === 'whatsapp' && (
        <FormItem>
          <FormLabel>Nomor WhatsApp</FormLabel>
          <FormControl>
            <Input
              value={content.whatsapp_number || ''}
              onChange={(e) => updateContent('whatsapp_number', e.target.value)}
              placeholder="628123456789"
            />
          </FormControl>
        </FormItem>
      )}

      {content.submit_action === 'email' && (
        <FormItem>
          <FormLabel>Email Tujuan</FormLabel>
          <FormControl>
            <Input
              type="email"
              value={content.email_to || ''}
              onChange={(e) => updateContent('email_to', e.target.value)}
              placeholder="email@example.com"
            />
          </FormControl>
        </FormItem>
      )}
    </div>
  );
}
