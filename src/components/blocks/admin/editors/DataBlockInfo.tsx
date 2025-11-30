import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info } from 'lucide-react';

interface DataBlockInfoProps {
  blockType: 'tools' | 'products' | 'workshops' | 'resources';
}

const blockInfo = {
  tools: {
    title: 'Blok Tools',
    description: 'Blok ini secara otomatis menampilkan tools dari database. Anda tidak perlu mengisi konten manual.',
    manage: 'Kelola tools di menu Admin > Tools',
  },
  products: {
    title: 'Blok Products',
    description: 'Blok ini secara otomatis menampilkan produk dari database. Anda tidak perlu mengisi konten manual.',
    manage: 'Kelola produk di menu Admin > Products',
  },
  workshops: {
    title: 'Blok Workshops',
    description: 'Blok ini secara otomatis menampilkan workshop dari database. Anda tidak perlu mengisi konten manual.',
    manage: 'Kelola workshop di menu Admin > Workshop & Training',
  },
  resources: {
    title: 'Blok Free Resources',
    description: 'Blok ini secara otomatis menampilkan resource gratis dari database. Anda tidak perlu mengisi konten manual.',
    manage: 'Kelola resources di menu Admin > Free Resources',
  },
};

export function DataBlockInfo({ blockType }: DataBlockInfoProps) {
  const info = blockInfo[blockType];

  return (
    <Alert>
      <Info className="h-4 w-4" />
      <AlertTitle>{info.title}</AlertTitle>
      <AlertDescription className="space-y-2">
        <p>{info.description}</p>
        <p className="text-sm font-medium">{info.manage}</p>
      </AlertDescription>
    </Alert>
  );
}
