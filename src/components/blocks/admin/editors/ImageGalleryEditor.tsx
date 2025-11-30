import { useState, useEffect } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2, Image as ImageIcon } from 'lucide-react';

interface ImageItem {
  url: string;
  caption?: string;
  link?: string;
}

interface ImageGalleryEditorProps {
  form: UseFormReturn<any>;
}

export function ImageGalleryEditor({ form }: ImageGalleryEditorProps) {
  const [images, setImages] = useState<ImageItem[]>([{ url: '', caption: '', link: '' }]);

  useEffect(() => {
    const contentValue = form.getValues('content.images');
    if (contentValue && Array.isArray(contentValue) && contentValue.length > 0) {
      setImages(contentValue);
    }
  }, [form]);

  useEffect(() => {
    form.setValue('content.images', images.filter(img => img.url.trim() !== ''));
  }, [images, form]);

  const addImage = () => {
    setImages([...images, { url: '', caption: '', link: '' }]);
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const updateImage = (index: number, field: keyof ImageItem, value: string) => {
    const newImages = [...images];
    newImages[index] = { ...newImages[index], [field]: value };
    setImages(newImages);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label>Galeri Gambar</Label>
        <Button type="button" onClick={addImage} size="sm" variant="outline">
          <Plus className="w-4 h-4 mr-2" />
          Tambah Gambar
        </Button>
      </div>

      <div className="space-y-4">
        {images.map((image, index) => (
          <Card key={index}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" />
                  Gambar {index + 1}
                </span>
                {images.length > 1 && (
                  <Button
                    type="button"
                    onClick={() => removeImage(index)}
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label htmlFor={`url-${index}`}>URL Gambar *</Label>
                <Input
                  id={`url-${index}`}
                  placeholder="https://example.com/image.jpg"
                  value={image.url}
                  onChange={(e) => updateImage(index, 'url', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor={`caption-${index}`}>Caption (Opsional)</Label>
                <Input
                  id={`caption-${index}`}
                  placeholder="Deskripsi gambar"
                  value={image.caption || ''}
                  onChange={(e) => updateImage(index, 'caption', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor={`link-${index}`}>Link (Opsional)</Label>
                <Input
                  id={`link-${index}`}
                  placeholder="https://example.com"
                  value={image.link || ''}
                  onChange={(e) => updateImage(index, 'link', e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
