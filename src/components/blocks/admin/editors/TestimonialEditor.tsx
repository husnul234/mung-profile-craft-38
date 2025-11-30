import { FormControl, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';
import { UseFormReturn } from 'react-hook-form';

interface TestimonialEditorProps {
  form: UseFormReturn<any>;
}

export function TestimonialEditor({ form }: TestimonialEditorProps) {
  const content = form.watch('content') || { testimonials: [] };
  const testimonials = content.testimonials || [];

  const updateTestimonials = (newTestimonials: any[]) => {
    form.setValue('content', { ...content, testimonials: newTestimonials });
  };

  const addTestimonial = () => {
    updateTestimonials([...testimonials, { name: '', role: '', avatar: '', content: '', rating: 5 }]);
  };

  const removeTestimonial = (index: number) => {
    updateTestimonials(testimonials.filter((_: any, i: number) => i !== index));
  };

  const updateTestimonial = (index: number, key: string, value: any) => {
    const newTestimonials = [...testimonials];
    newTestimonials[index] = { ...newTestimonials[index], [key]: value };
    updateTestimonials(newTestimonials);
  };

  return (
    <div className="space-y-4">
      {testimonials.map((testimonial: any, index: number) => (
        <div key={index} className="p-4 border rounded-lg space-y-3">
          <div className="flex items-center justify-between">
            <FormLabel>Testimonial {index + 1}</FormLabel>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeTestimonial(index)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
          <FormItem>
            <FormLabel>Nama</FormLabel>
            <FormControl>
              <Input
                value={testimonial.name || ''}
                onChange={(e) => updateTestimonial(index, 'name', e.target.value)}
              />
            </FormControl>
          </FormItem>
          <FormItem>
            <FormLabel>Jabatan/Role</FormLabel>
            <FormControl>
              <Input
                value={testimonial.role || ''}
                onChange={(e) => updateTestimonial(index, 'role', e.target.value)}
              />
            </FormControl>
          </FormItem>
          <FormItem>
            <FormLabel>Avatar URL</FormLabel>
            <FormControl>
              <Input
                value={testimonial.avatar || ''}
                onChange={(e) => updateTestimonial(index, 'avatar', e.target.value)}
              />
            </FormControl>
          </FormItem>
          <FormItem>
            <FormLabel>Testimoni</FormLabel>
            <FormControl>
              <Textarea
                value={testimonial.content || ''}
                onChange={(e) => updateTestimonial(index, 'content', e.target.value)}
                rows={3}
              />
            </FormControl>
          </FormItem>
          <FormItem>
            <FormLabel>Rating (1-5)</FormLabel>
            <FormControl>
              <Input
                type="number"
                min="1"
                max="5"
                value={testimonial.rating || 5}
                onChange={(e) => updateTestimonial(index, 'rating', parseInt(e.target.value))}
              />
            </FormControl>
          </FormItem>
        </div>
      ))}
      <Button type="button" variant="outline" onClick={addTestimonial} className="w-full">
        <Plus className="w-4 h-4 mr-2" />
        Tambah Testimonial
      </Button>
    </div>
  );
}
