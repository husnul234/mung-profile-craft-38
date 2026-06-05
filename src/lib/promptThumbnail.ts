import thumbGuru from '@/assets/auto-prompt/thumb-guru.jpg';
import thumbContent from '@/assets/auto-prompt/thumb-content.jpg';
import thumbProduct from '@/assets/auto-prompt/thumb-product.jpg';
import thumbImage from '@/assets/auto-prompt/thumb-image.jpg';

// Mapping nama kategori (prompt_categories.name) → gambar default thumbnail
const CATEGORY_THUMB: Record<string, string> = {
  mpi: thumbGuru,
  pendidikan: thumbGuru,
  guru: thumbGuru,
  copywriting: thumbContent,
  website: thumbContent,
  marketing: thumbProduct,
  canva: thumbImage,
  poster: thumbImage,
  image: thumbImage,
  foto: thumbImage,
};

export const getPromptThumbnail = (
  imageUrl?: string | null,
  categoryName?: string | null,
): string | null => {
  if (imageUrl) return imageUrl;
  if (categoryName) {
    const key = categoryName.toLowerCase().trim();
    if (CATEGORY_THUMB[key]) return CATEGORY_THUMB[key];
  }
  return null;
};
