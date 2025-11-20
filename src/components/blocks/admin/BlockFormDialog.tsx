import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from '@/integrations/supabase/types';
import { useToast } from '@/hooks/use-toast';
import { BlockTypeSelector } from './BlockTypeSelector';
import { LayoutStyleSelector } from './LayoutStyleSelector';
import { BlockContentHelper } from './BlockContentHelper';
import { Loader2 } from 'lucide-react';

type ContentBlock = Tables<'content_blocks'>;

const formSchema = z.object({
  type: z.string().min(1, 'Block type is required'),
  title: z.string().min(1, 'Title is required').max(200),
  layout_style: z.string().min(1, 'Layout style is required'),
  content: z.string().min(1, 'Content is required'),
  is_active: z.boolean().default(true),
});

interface BlockFormDialogProps {
  open: boolean;
  onClose: () => void;
  block: ContentBlock | null;
}

export function BlockFormDialog({ open, onClose, block }: BlockFormDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [selectedType, setSelectedType] = useState('text');

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: 'text',
      title: '',
      layout_style: 'default',
      content: '{}',
      is_active: true,
    },
  });

  useEffect(() => {
    if (block) {
      setSelectedType(block.type);
      form.reset({
        type: block.type,
        title: block.title,
        layout_style: block.layout_style,
        content: JSON.stringify(block.content, null, 2),
        is_active: block.is_active ?? true,
      });
    } else {
      setSelectedType('text');
      form.reset({
        type: 'text',
        title: '',
        layout_style: 'default',
        content: '{}',
        is_active: true,
      });
    }
  }, [block, form]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      setLoading(true);
      let contentJson;
      try {
        contentJson = JSON.parse(values.content);
      } catch {
        toast({
          title: "Invalid JSON",
          description: "Content must be valid JSON",
          variant: "destructive",
        });
        return;
      }

      if (block) {
        const { error } = await supabase
          .from('content_blocks')
          .update({
            type: values.type,
            title: values.title,
            layout_style: values.layout_style,
            content: contentJson,
            is_active: values.is_active,
          })
          .eq('id', block.id);

        if (error) throw error;

        toast({
          title: "Success",
          description: "Block updated successfully",
        });
      } else {
        const { data: maxOrder } = await supabase
          .from('content_blocks')
          .select('order_index')
          .order('order_index', { ascending: false })
          .limit(1)
          .single();

        const { error } = await supabase
          .from('content_blocks')
          .insert({
            type: values.type,
            title: values.title,
            layout_style: values.layout_style,
            content: contentJson,
            is_active: values.is_active,
            order_index: (maxOrder?.order_index ?? -1) + 1,
          });

        if (error) throw error;

        toast({
          title: "Success",
          description: "Block created successfully",
        });
      }

      onClose();
    } catch (error) {
      console.error('Error saving block:', error);
      toast({
        title: "Error",
        description: "Failed to save block",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{block ? 'Edit Block' : 'Create New Block'}</DialogTitle>
          <DialogDescription>
            {block ? 'Update the block details below' : 'Add a new content block to your page'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Block Type</FormLabel>
                  <FormControl>
                    <BlockTypeSelector 
                      value={field.value} 
                      onChange={(value) => {
                        field.onChange(value);
                        setSelectedType(value);
                      }} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter block title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="layout_style"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Layout Style</FormLabel>
                  <FormControl>
                    <LayoutStyleSelector value={field.value} onChange={field.onChange} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <BlockContentHelper blockType={selectedType} />

            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Content (JSON)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='{"text": "Your content here"}'
                      className="font-mono text-sm min-h-[200px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {block ? 'Update Block' : 'Create Block'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
