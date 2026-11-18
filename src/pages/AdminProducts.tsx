import { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useProducts } from '@/hooks/useProducts';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Upload, X, ArrowUp, ArrowDown, FolderPlus, LayoutGrid, List, GripVertical, Check } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAddToPortfolio } from '@/hooks/useAddToPortfolio';
import { usePortfolioTitles } from '@/hooks/usePortfolioTitles';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DndContext, closestCenter, DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const productSchema = z.object({
  title: z.string().trim().min(1, 'Title wajib diisi').max(200, 'Title maksimal 200 karakter'),
  description: z.string().max(500, 'Deskripsi maksimal 500 karakter').optional().nullable(),
  link: z.string().trim().url('Link harus berapa URL yang valid').max(500, 'Link maksimal 500 karakter'),
  price: z.coerce.number().min(0, 'Harga harus positif').optional().nullable(),
  original_price: z.coerce.number().min(0, 'Harga asli harus positif').optional().nullable(),
  button_text: z.string().max(50, 'Text tombol maksimal 50 karakter').default('BELI'),
  button_color: z.enum(['green', 'blue', 'red', 'purple', 'orange', 'pink']).default('green'),
  button_icon: z.enum(['ShoppingCart', 'Lock', 'ExternalLink', 'ArrowRight', 'Download']).default('ShoppingCart'),
  order_index: z.coerce.number().int().min(0, 'Order harus bilangan positif').default(0),
});

type ProductFormData = z.infer<typeof productSchema>;

interface ProductItem {
  id: string;
  title: string;
  description?: string | null;
  link: string;
  image_url: string;
  price?: number | null;
  original_price?: number | null;
  button_text: string;
  button_color: string;
  button_icon: string;
  order_index: number;
  is_active: boolean;
}

const SortableProductRow = ({ item, index, totalItems, onMoveUp, onMoveDown, onEdit, onDelete, onAddToPortfolio, isInPortfolio }: {
  item: ProductItem;
  index: number;
  totalItems: number;
  onMoveUp: (item: ProductItem, index: number) => void;
  onMoveDown: (item: ProductItem, index: number) => void;
  onEdit: (item: ProductItem) => void;
  onDelete: (item: ProductItem) => void;
  onAddToPortfolio: (item: ProductItem) => void;
  isInPortfolio: boolean;
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  return (
    <TableRow ref={setNodeRef} style={style}>
      <TableCell>
        <button {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground touch-none">
          <GripVertical className="w-4 h-4" />
        </button>
      </TableCell>
      <TableCell>
        <img src={item.image_url} alt={item.title} className="w-12 h-12 object-cover rounded" loading="lazy" />
      </TableCell>
      <TableCell>
        <p className="font-medium text-sm">{item.title}</p>
        {item.description && (
          <p className="text-xs text-muted-foreground line-clamp-1">{item.description}</p>
        )}
      </TableCell>
      <TableCell>
        <div className="flex flex-col">
          {item.original_price && (
            <span className="text-xs text-muted-foreground line-through">
              Rp {item.original_price.toLocaleString('id-ID')}
            </span>
          )}
          {item.price && (
            <span className="text-sm font-bold">
              Rp {item.price.toLocaleString('id-ID')}
            </span>
          )}
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center justify-end gap-1">
          <Button variant="ghost" size="sm" className={isInPortfolio ? 'text-emerald-600' : ''} onClick={() => !isInPortfolio && onAddToPortfolio(item)} disabled={isInPortfolio} title={isInPortfolio ? 'Sudah di Portfolio' : 'Tambah ke Portfolio'}>
            {isInPortfolio ? <Check className="w-4 h-4" /> : <FolderPlus className="w-4 h-4" />}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onEdit(item)}>
            <Pencil className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="text-destructive" onClick={() => onDelete(item)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
};

const AdminProducts = () => {
  const { data, isLoading, error } = useProducts();
  const queryClient = useQueryClient();
  const addToPortfolio = useAddToPortfolio();
  const { data: portfolioTitles } = usePortfolioTitles();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ProductItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<ProductItem | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      title: '',
      description: '',
      link: '',
      price: undefined,
      original_price: undefined,
      button_text: 'BELI',
      button_color: 'green',
      button_icon: 'ShoppingCart',
      order_index: 0,
    },
  });

  // Handle image file selection
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('File harus berupa gambar');
        return;
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Ukuran file maksimal 5MB');
        return;
      }
      setImageFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Upload image to Supabase Storage
  const uploadImage = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
    const filePath = `products/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('product-images')
      .getPublicUrl(filePath);

    return publicUrl;
  };

  // Delete old image from storage
  const deleteOldImage = async (imageUrl: string) => {
    try {
      // Extract path from URL
      const urlParts = imageUrl.split('/product-images/');
      if (urlParts.length > 1) {
        const filePath = urlParts[1];
        await supabase.storage.from('product-images').remove([`products/${filePath}`]);
      }
    } catch (err) {
      console.error('Error deleting old image:', err);
    }
  };

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (formData: ProductFormData) => {
      if (!imageFile) {
        throw new Error('Gambar wajib diupload');
      }

      setUploadingImage(true);
      const imageUrl = await uploadImage(imageFile);
      setUploadingImage(false);

      const { error } = await supabase.from('products').insert([{
        title: formData.title,
        description: formData.description || null,
        link: formData.link,
        image_url: imageUrl,
        price: formData.price || null,
        original_price: formData.original_price || null,
        button_text: formData.button_text || 'BELI',
        button_color: formData.button_color || 'green',
        button_icon: formData.button_icon || 'ShoppingCart',
        order_index: data?.length || 0,
        is_active: true,
      }]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product berhasil ditambahkan!');
      resetForm();
    },
    onError: (error: any) => {
      setUploadingImage(false);
      toast.error(`Gagal menambahkan: ${error.message}`);
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, formData, oldImageUrl }: { id: string; formData: ProductFormData; oldImageUrl: string }) => {
      let imageUrl = oldImageUrl;

      // If new image is uploaded, upload it and delete old one
      if (imageFile) {
        setUploadingImage(true);
        imageUrl = await uploadImage(imageFile);
        await deleteOldImage(oldImageUrl);
        setUploadingImage(false);
      }

      const { error } = await supabase
        .from('products')
        .update({
          title: formData.title,
          description: formData.description || null,
          link: formData.link,
          image_url: imageUrl,
          price: formData.price || null,
          original_price: formData.original_price || null,
          button_text: formData.button_text || 'BELI',
          button_color: formData.button_color || 'green',
          button_icon: formData.button_icon || 'ShoppingCart',
        })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product berhasil diupdate!');
      resetForm();
    },
    onError: (error: any) => {
      setUploadingImage(false);
      toast.error(`Gagal mengupdate: ${error.message}`);
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async ({ id, imageUrl }: { id: string; imageUrl: string }) => {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      // Delete image from storage
      await deleteOldImage(imageUrl);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product berhasil dihapus!');
      setDeleteItem(null);
    },
    onError: (error: any) => {
      toast.error(`Gagal menghapus: ${error.message}`);
    },
  });

  // Reorder mutation
  const reorderMutation = useMutation({
    mutationFn: async (newList: { id: string; order_index: number }[]) => {
      await Promise.all(
        newList.map(({ id, order_index }) =>
          supabase.from('products').update({ order_index }).eq('id', id)
        )
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Urutan berhasil diubah!');
    },
    onError: (error: any) => {
      toast.error(`Gagal mengubah urutan: ${error.message}`);
    },
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !data) return;
    const oldIndex = data.findIndex(d => d.id === active.id);
    const newIndex = data.findIndex(d => d.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const newList = [...data];
    const [moved] = newList.splice(oldIndex, 1);
    newList.splice(newIndex, 0, moved);
    reorderMutation.mutate(newList.map((it, i) => ({ id: it.id, order_index: i })));
  };

  const handleMoveUp = (item: ProductItem, index: number) => {
    if (index === 0 || !data) return;
    const newList = [...data];
    [newList[index - 1], newList[index]] = [newList[index], newList[index - 1]];
    reorderMutation.mutate(newList.map((it, i) => ({ id: it.id, order_index: i })));
  };

  const handleMoveDown = (item: ProductItem, index: number) => {
    if (!data || index === data.length - 1) return;
    const newList = [...data];
    [newList[index], newList[index + 1]] = [newList[index + 1], newList[index]];
    reorderMutation.mutate(newList.map((it, i) => ({ id: it.id, order_index: i })));
  };

  const resetForm = () => {
    setIsDialogOpen(false);
    setEditingItem(null);
    setImageFile(null);
    setImagePreview(null);
    reset();
  };

  const onSubmit = (formData: ProductFormData) => {
    if (editingItem) {
      updateMutation.mutate({ 
        id: editingItem.id, 
        formData,
        oldImageUrl: editingItem.image_url 
      });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (item: ProductItem) => {
    setEditingItem(item);
    setImagePreview(item.image_url);
    reset({
      title: item.title,
      description: item.description || '',
      link: item.link,
      price: item.price || undefined,
      original_price: item.original_price || undefined,
      button_text: item.button_text || 'BELI',
      button_color: item.button_color as any || 'green',
      button_icon: item.button_icon as any || 'ShoppingCart',
      order_index: item.order_index,
    });
    setIsDialogOpen(true);
  };

  const handleAdd = () => {
    setEditingItem(null);
    setImageFile(null);
    setImagePreview(null);
    reset({
      title: '',
      description: '',
      link: '',
      price: undefined,
      original_price: undefined,
      button_text: 'BELI',
      button_color: 'green',
      button_icon: 'ShoppingCart',
      order_index: data ? data.length : 0,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = () => {
    if (deleteItem) {
      deleteMutation.mutate({ 
        id: deleteItem.id, 
        imageUrl: deleteItem.image_url 
      });
    }
  };

  const removeImagePreview = () => {
    setImageFile(null);
    setImagePreview(editingItem?.image_url || null);
  };

  return (
    <AdminLayout title="Products">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Button onClick={handleAdd} size="sm" className="h-9">
          <Plus className="w-4 h-4 mr-1.5" />
          Tambah Product
        </Button>
        <div className="flex items-center gap-1 border rounded-lg p-1">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('grid')}
          >
            <LayoutGrid className="w-4 h-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {isLoading && <p>Loading...</p>}
      {error && <p className="text-destructive">Gagal memuat products.</p>}

      {viewMode === 'list' ? (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={data?.map(d => d.id) || []} strategy={verticalListSortingStrategy}>
            <div className="border rounded-lg overflow-x-auto">
              <Table className="min-w-[580px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10"></TableHead>
                    <TableHead className="w-16">Gambar</TableHead>
                    <TableHead>Nama</TableHead>
                    <TableHead className="w-32">Harga</TableHead>
                    <TableHead className="w-40 text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.map((item, index) => (
                    <SortableProductRow
                      key={item.id}
                      item={item as ProductItem}
                      index={index}
                      totalItems={data.length}
                      onMoveUp={handleMoveUp}
                      onMoveDown={handleMoveDown}
                      onEdit={handleEdit}
                      onDelete={setDeleteItem}
                      onAddToPortfolio={(it) => addToPortfolio.mutate({ title: it.title, description: it.description, url: it.link, image_url: it.image_url, category: 'paid', type: 'other', tags: ['product'] })}
                      isInPortfolio={portfolioTitles?.has(item.title) ?? false}
                    />
                  ))}
                </TableBody>
              </Table>
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.map((item, index) => (
            <div key={item.id} className="border rounded-lg overflow-hidden">
              <img 
                src={item.image_url} 
                alt={item.title} 
                className="w-full h-48 object-cover"
                loading="lazy"
              />
              <div className="p-4">
                <p className="font-semibold mb-1">{item.title}</p>
                {item.description && (
                  <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{item.description}</p>
                )}
                <div className="flex gap-2 items-center mb-2">
                  {item.original_price && (
                    <span className="text-xs text-muted-foreground line-through">
                      Rp {item.original_price.toLocaleString('id-ID')}
                    </span>
                  )}
                  {item.price && (
                    <span className="text-sm font-bold text-foreground">
                      Rp {item.price.toLocaleString('id-ID')}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <div className={`px-2 py-1 rounded text-xs text-white ${
                    item.button_color === 'green' ? 'bg-green-600' :
                    item.button_color === 'blue' ? 'bg-blue-600' :
                    item.button_color === 'red' ? 'bg-red-600' :
                    item.button_color === 'purple' ? 'bg-purple-600' :
                    item.button_color === 'orange' ? 'bg-orange-600' :
                    'bg-pink-600'
                  }`}>
                    {item.button_text || 'BELI'}
                  </div>
                  <span className="text-xs text-muted-foreground">{item.button_icon}</span>
                </div>
                <p className="text-xs text-muted-foreground mb-3">Order: {item.order_index}</p>
                <div className="flex gap-2 mb-2">
                  <Button variant="outline" size="sm" onClick={() => handleMoveUp(item as ProductItem, index)} disabled={index === 0 || reorderMutation.isPending} className="flex-1">
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleMoveDown(item as ProductItem, index)} disabled={!data || index === data.length - 1 || reorderMutation.isPending} className="flex-1">
                    <ArrowDown className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex gap-2 mb-2">
                  <Button variant="outline" size="sm" onClick={() => addToPortfolio.mutate({ title: item.title, description: item.description, url: item.link, image_url: item.image_url, category: 'paid', type: 'other', tags: ['product'] })} disabled={addToPortfolio.isPending || (portfolioTitles?.has(item.title) ?? false)} className={`flex-1 ${portfolioTitles?.has(item.title) ? 'text-emerald-600 border-emerald-500/30' : ''}`} title={portfolioTitles?.has(item.title) ? 'Sudah di Portfolio' : 'Tambah ke Portfolio'}>
                    {portfolioTitles?.has(item.title) ? <Check className="w-4 h-4 mr-1" /> : <FolderPlus className="w-4 h-4 mr-1" />}
                    {portfolioTitles?.has(item.title) ? 'Di Portfolio' : 'Portfolio'}
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(item as ProductItem)} className="flex-1">
                    <Pencil className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => setDeleteItem(item as ProductItem)} className="flex-1">
                    <Trash2 className="w-4 h-4 mr-1" />
                    Hapus
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={(open) => !open && resetForm()}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Product' : 'Tambah Product'}</DialogTitle>
            <DialogDescription>
              {editingItem ? 'Update informasi product.' : 'Tambahkan product baru ke carousel.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Image Upload */}
            <div>
              <Label>Gambar Product</Label>
              {imagePreview ? (
                <div className="relative mt-2">
                  <img 
                    src={imagePreview} 
                    alt="Preview" 
                    className="w-full h-48 object-cover rounded-md border"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={removeImagePreview}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="mt-2">
                  <Label 
                    htmlFor="image-upload"
                    className="flex items-center justify-center w-full h-32 border-2 border-dashed rounded-md cursor-pointer hover:bg-accent"
                  >
                    <div className="text-center">
                      <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        Klik untuk upload gambar
                      </span>
                      <p className="text-xs text-muted-foreground mt-1">
                        Max 5MB (JPG, PNG, WEBP)
                      </p>
                    </div>
                  </Label>
                  <Input
                    id="image-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </div>
              )}
              {!editingItem && !imageFile && (
                <p className="text-sm text-destructive mt-1">Gambar wajib diupload</p>
              )}
            </div>

            <div>
              <Label htmlFor="title">Nama Produk</Label>
              <Input id="title" {...register('title')} placeholder="English Text Pro Basic" />
              {errors.title && <p className="text-sm text-destructive mt-1">{errors.title.message}</p>}
            </div>

            <div>
              <Label htmlFor="description">Deskripsi Singkat</Label>
              <textarea
                id="description"
                {...register('description')}
                placeholder="Tools untuk membuat teks dan soal bahasa Inggris..."
                className="w-full min-h-[80px] px-3 py-2 text-sm rounded-md border border-input bg-background"
                maxLength={500}
              />
              {errors.description && <p className="text-sm text-destructive mt-1">{errors.description.message}</p>}
            </div>
            
            <div>
              <Label htmlFor="link">Link URL</Label>
              <Input id="link" {...register('link')} placeholder="https://example.com" />
              {errors.link && <p className="text-sm text-destructive mt-1">{errors.link.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <Label htmlFor="original_price">Harga Asli (Opsional)</Label>
                <Input 
                  id="original_price" 
                  type="number" 
                  {...register('original_price')} 
                  placeholder="149000"
                />
                {errors.original_price && <p className="text-sm text-destructive mt-1">{errors.original_price.message}</p>}
              </div>
              
              <div>
                <Label htmlFor="price">Harga</Label>
                <Input 
                  id="price" 
                  type="number" 
                  {...register('price')} 
                  placeholder="99000"
                />
                {errors.price && <p className="text-sm text-destructive mt-1">{errors.price.message}</p>}
              </div>
            </div>

            <div>
              <Label htmlFor="button_text">Text Tombol</Label>
              <Input id="button_text" {...register('button_text')} placeholder="BELI" />
              {errors.button_text && <p className="text-sm text-destructive mt-1">{errors.button_text.message}</p>}
            </div>

            <div>
              <Label htmlFor="button_color">Warna Tombol</Label>
              <select
                id="button_color"
                {...register('button_color')}
                className="w-full px-3 py-2 text-sm rounded-md border border-input bg-background"
              >
                <option value="green">🟢 Green</option>
                <option value="blue">🔵 Blue</option>
                <option value="red">🔴 Red</option>
                <option value="purple">🟣 Purple</option>
                <option value="orange">🟠 Orange</option>
                <option value="pink">🩷 Pink</option>
              </select>
              {errors.button_color && <p className="text-sm text-destructive mt-1">{errors.button_color.message}</p>}
            </div>

            <div>
              <Label htmlFor="button_icon">Icon Tombol</Label>
              <select
                id="button_icon"
                {...register('button_icon')}
                className="w-full px-3 py-2 text-sm rounded-md border border-input bg-background"
              >
                <option value="ShoppingCart">🛒 Shopping Cart</option>
                <option value="Lock">🔒 Lock</option>
                <option value="ExternalLink">↗️ External Link</option>
                <option value="ArrowRight">➡️ Arrow Right</option>
                <option value="Download">⬇️ Download</option>
              </select>
              {errors.button_icon && <p className="text-sm text-destructive mt-1">{errors.button_icon.message}</p>}
            </div>
            
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={resetForm}>
                Batal
              </Button>
              <Button 
                type="submit" 
                disabled={createMutation.isPending || updateMutation.isPending || uploadingImage}
              >
                {uploadingImage ? 'Mengupload...' : (createMutation.isPending || updateMutation.isPending) ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Product?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus "{deleteItem?.title}"? Gambar product juga akan dihapus dari storage. Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Menghapus...' : 'Hapus'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
};

export default AdminProducts;
