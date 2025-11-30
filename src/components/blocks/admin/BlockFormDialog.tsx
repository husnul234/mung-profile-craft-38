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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from '@/integrations/supabase/types';
import { useToast } from '@/hooks/use-toast';
import { BlockTypeSelector } from './BlockTypeSelector';
import { LayoutStyleSelector } from './LayoutStyleSelector';
import { TextBlockEditor } from './editors/TextBlockEditor';
import { CustomHtmlEditor } from './editors/CustomHtmlEditor';
import { ImageGalleryEditor } from './editors/ImageGalleryEditor';
import { DataBlockInfo } from './editors/DataBlockInfo';
import { VideoEditor } from './editors/VideoEditor';
import { FaqEditor } from './editors/FaqEditor';
import { TestimonialEditor } from './editors/TestimonialEditor';
import { ContactFormEditor } from './editors/ContactFormEditor';
import { CtaEditor } from './editors/CtaEditor';
import { ButtonEditor } from './editors/ButtonEditor';
import { ListEditor } from './editors/ListEditor';
import { EmbedEditor } from './editors/EmbedEditor';
import { DividerEditor } from './editors/DividerEditor';
import { SpacerEditor } from './editors/SpacerEditor';
import { Loader2 } from 'lucide-react';

type ContentBlock = Tables<'content_blocks'>;

const formSchema = z.object({
  type: z.string().min(1, 'Block type is required'),
  title: z.string().min(1, 'Title is required').max(200),
  layout_style: z.string().min(1, 'Layout style is required'),
  position: z.string().default('middle'),
  content: z.any(),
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

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: 'text',
      title: '',
      layout_style: 'default',
      position: 'middle',
      content: { text: '', html: '' },
      is_active: true,
    },
  });

  // Watch the type field to determine which editor to show
  const selectedType = form.watch('type');

  // Auto-fill title and layout_style for plain_text blocks
  useEffect(() => {
    if (selectedType === 'plain_text') {
      form.setValue('title', 'Section Label');
      form.setValue('layout_style', 'naked');
    }
  }, [selectedType, form]);

  useEffect(() => {
    if (block) {
      form.reset({
        type: block.type,
        title: block.title,
        layout_style: block.layout_style,
        position: (block as any).position || 'middle',
        content: block.content,
        is_active: block.is_active ?? true,
      });
    } else {
      form.reset({
        type: 'text',
        title: '',
        layout_style: 'default',
        position: 'middle',
        content: { text: '', html: '' },
        is_active: true,
      });
    }
  }, [block, form]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      setLoading(true);
      
      // For plain_text blocks, auto-fill title and layout_style
      if (values.type === 'plain_text') {
        values.title = 'Section Label';
        values.layout_style = 'naked';
      }
      
      // For data blocks (tools, products, workshops, resources), use empty object
      let contentJson = values.content;
      if (['tools', 'products', 'workshops', 'resources'].includes(values.type)) {
        contentJson = {};
      }

      if (block) {
        const { error } = await supabase
          .from('content_blocks')
          .update({
            type: values.type,
            title: values.title,
            layout_style: values.layout_style,
            position: values.position,
            content: contentJson,
            is_active: values.is_active,
          })
          .eq('id', block.id);

        if (error) throw error;

        toast({
          title: "Berhasil",
          description: "Blok berhasil diupdate",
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
            position: values.position,
            content: contentJson,
            is_active: values.is_active,
            order_index: (maxOrder?.order_index ?? -1) + 1,
          });

        if (error) throw error;

        toast({
          title: "Berhasil",
          description: "Blok berhasil dibuat",
        });
      }

      onClose();
    } catch (error) {
      console.error('Error saving block:', error);
      toast({
        title: "Error",
        description: "Gagal menyimpan blok",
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
          <DialogDescription className="text-xs md:text-sm">
            {block ? 'Update the block details below' : 'Add a new content block to your page'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 md:space-y-6">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Block Type</FormLabel>
                  <FormControl>
                    <BlockTypeSelector 
                      value={field.value} 
                      onChange={field.onChange} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Hide Title and Layout Style for Plain Text blocks */}
            {selectedType !== 'plain_text' && (
              <>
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
              </>
            )}

            <FormField
              control={form.control}
              name="position"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Position on Page</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select position" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="header">Header - After profile header</SelectItem>
                      <SelectItem value="priority">Priority - Top of the page</SelectItem>
                      <SelectItem value="after_priority">After Priority Section</SelectItem>
                      <SelectItem value="tools">Tools & Resources Section</SelectItem>
                      <SelectItem value="services">Services Section</SelectItem>
                      <SelectItem value="products">Products Section</SelectItem>
                      <SelectItem value="contact">Contact Section</SelectItem>
                      <SelectItem value="footer">Footer - Before footer</SelectItem>
                      <SelectItem value="middle">Middle - Default position</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Dynamic content editor based on block type */}
            {(selectedType === 'text' || selectedType === 'plain_text') && <TextBlockEditor form={form} />}
            {selectedType === 'custom_html' && <CustomHtmlEditor form={form} />}
            {selectedType === 'image_gallery' && <ImageGalleryEditor form={form} />}
            {selectedType === 'video' && <VideoEditor form={form} />}
            {selectedType === 'faq' && <FaqEditor form={form} />}
            {selectedType === 'testimonial' && <TestimonialEditor form={form} />}
            {selectedType === 'contact_form' && <ContactFormEditor form={form} />}
            {selectedType === 'cta' && <CtaEditor form={form} />}
            {selectedType === 'button' && <ButtonEditor form={form} />}
            {selectedType === 'list' && <ListEditor form={form} />}
            {selectedType === 'embed' && <EmbedEditor form={form} />}
            {selectedType === 'divider' && <DividerEditor form={form} />}
            {selectedType === 'spacer' && <SpacerEditor form={form} />}
            {['tools', 'products', 'workshops', 'resources'].includes(selectedType) && (
              <DataBlockInfo blockType={selectedType as any} />
            )}

            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={onClose} disabled={loading} className="w-full sm:w-auto">
                Cancel
              </Button>
              <Button type="submit" disabled={loading} className="w-full sm:w-auto">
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
