import { Tables } from '@/integrations/supabase/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

type ContentBlock = Tables<'content_blocks'>;

interface ContactFormBlockProps {
  block: ContentBlock;
}

export function ContactFormBlock({ block }: ContactFormBlockProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });

  const content = block.content as {
    description?: string;
    fields?: string[];
    submit_action?: 'whatsapp' | 'email';
    whatsapp_number?: string;
    email_to?: string;
  };

  const fields = content.fields || ['name', 'email', 'message'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (content.submit_action === 'whatsapp' && content.whatsapp_number) {
      const message = `Nama: ${formData.name}%0AEmail: ${formData.email}%0ATelepon: ${formData.phone}%0APesan: ${formData.message}`;
      window.open(`https://wa.me/${content.whatsapp_number}?text=${message}`, '_blank');
    } else {
      toast({
        title: 'Pesan Terkirim',
        description: 'Terima kasih telah menghubungi kami!',
      });
    }

    setFormData({ name: '', email: '', phone: '', message: '' });
  };

  return (
    <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
      {block.title && (
        <h3 className="text-xl font-semibold text-foreground mb-2">{block.title}</h3>
      )}
      {content.description && (
        <p className="text-muted-foreground mb-6">{content.description}</p>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        {fields.includes('name') && (
          <div>
            <Label htmlFor="name">Nama</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
        )}
        {fields.includes('email') && (
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>
        )}
        {fields.includes('phone') && (
          <div>
            <Label htmlFor="phone">Telepon</Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>
        )}
        {fields.includes('message') && (
          <div>
            <Label htmlFor="message">Pesan</Label>
            <Textarea
              id="message"
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              required
              rows={4}
            />
          </div>
        )}
        <Button type="submit" className="w-full">
          Kirim Pesan
        </Button>
      </form>
    </div>
  );
}
