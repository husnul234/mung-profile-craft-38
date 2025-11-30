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
  layoutStyle?: string;
}

export function ContactFormBlock({ block, layoutStyle = 'default' }: ContactFormBlockProps) {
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

  // Compact layout - inline form
  if (layoutStyle === 'compact') {
    return (
      <div className="bg-muted/50 rounded-lg p-4 border border-border">
        {block.title && (
          <h4 className="font-semibold text-foreground mb-3 text-sm">{block.title}</h4>
        )}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            placeholder="Nama"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            size-sm
          />
          <Input
            placeholder="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            size-sm
          />
          <Button type="submit" size="sm">Kirim</Button>
        </form>
      </div>
    );
  }

  // Grid layout - 2 column
  if (layoutStyle === 'grid') {
    return (
      <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
        {block.title && (
          <h3 className="text-xl font-semibold text-foreground mb-2">{block.title}</h3>
        )}
        {content.description && (
          <p className="text-muted-foreground mb-4 text-sm">{content.description}</p>
        )}
        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
          {fields.includes('name') && (
            <div>
              <Label htmlFor="name" className="text-sm">Nama</Label>
              <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
            </div>
          )}
          {fields.includes('email') && (
            <div>
              <Label htmlFor="email" className="text-sm">Email</Label>
              <Input id="email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
            </div>
          )}
          {fields.includes('phone') && (
            <div>
              <Label htmlFor="phone" className="text-sm">Telepon</Label>
              <Input id="phone" type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
            </div>
          )}
          {fields.includes('message') && (
            <div className="col-span-2">
              <Label htmlFor="message" className="text-sm">Pesan</Label>
              <Textarea id="message" value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} required rows={3} />
            </div>
          )}
          <Button type="submit" className="col-span-2">Kirim Pesan</Button>
        </form>
      </div>
    );
  }

  // Large image layout - full width
  if (layoutStyle === 'large_image') {
    return (
      <div className="bg-card rounded-lg p-8 shadow-lg border border-border max-w-3xl mx-auto">
        {block.title && (
          <h2 className="text-3xl font-bold text-foreground mb-3 text-center">{block.title}</h2>
        )}
        {content.description && (
          <p className="text-muted-foreground mb-8 text-center text-lg">{content.description}</p>
        )}
        <form onSubmit={handleSubmit} className="space-y-6">
          {fields.includes('name') && (
            <div>
              <Label htmlFor="name" className="text-base">Nama</Label>
              <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required className="mt-2" />
            </div>
          )}
          {fields.includes('email') && (
            <div>
              <Label htmlFor="email" className="text-base">Email</Label>
              <Input id="email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required className="mt-2" />
            </div>
          )}
          {fields.includes('phone') && (
            <div>
              <Label htmlFor="phone" className="text-base">Telepon</Label>
              <Input id="phone" type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="mt-2" />
            </div>
          )}
          {fields.includes('message') && (
            <div>
              <Label htmlFor="message" className="text-base">Pesan</Label>
              <Textarea id="message" value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} required rows={5} className="mt-2" />
            </div>
          )}
          <Button type="submit" className="w-full" size="lg">Kirim Pesan</Button>
        </form>
      </div>
    );
  }

  // Default layout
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
