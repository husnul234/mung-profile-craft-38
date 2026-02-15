import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MemberLayout } from '@/components/member/MemberLayout';
import { usePromoMaterials } from '@/hooks/usePromoMaterials';
import { TierBadge } from '@/components/member/TierBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Download, Copy, Play, Image, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const MemberMaterialDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { materialsQuery, filesQuery } = usePromoMaterials();
  const filesData = filesQuery(id || '');
  const { toast } = useToast();

  const material = materialsQuery.data?.find(m => m.id === id);

  const handleCopyCaption = (caption: string) => {
    navigator.clipboard.writeText(caption);
    toast({ title: 'Caption berhasil disalin!' });
  };

  const handleDownload = async (url: string, fileName: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch {
      toast({ title: 'Gagal download file', variant: 'destructive' });
    }
  };

  if (materialsQuery.isLoading) {
    return (
      <MemberLayout>
        <Skeleton className="h-8 w-64 mb-4" />
        <Skeleton className="h-64 w-full" />
      </MemberLayout>
    );
  }

  if (!material) {
    return (
      <MemberLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Materi tidak ditemukan</p>
          <Button variant="link" onClick={() => navigate('/member/dashboard')}>Kembali</Button>
        </div>
      </MemberLayout>
    );
  }

  return (
    <MemberLayout>
      <div className="space-y-6">
        <Button variant="ghost" size="sm" onClick={() => navigate('/member/dashboard')}>
          <ArrowLeft className="w-4 h-4 mr-1" /> Kembali
        </Button>

        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">{material.title}</h1>
          <TierBadge tier={material.min_tier} size="lg" />
        </div>

        {material.description && (
          <p className="text-muted-foreground">{material.description}</p>
        )}

        {/* Files */}
        {filesData.isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full" />)}
          </div>
        ) : filesData.data && filesData.data.length > 0 ? (
          <div className="space-y-4">
            {filesData.data.map(file => (
              <Card key={file.id}>
                <CardContent className="p-4">
                  {file.file_type === 'image' && (
                    <div className="space-y-3">
                      <img src={file.file_url} alt={file.file_name} className="rounded-lg max-h-80 w-auto" />
                      <div className="flex items-center gap-2">
                        <Image className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm flex-1">{file.file_name}</span>
                        <Button size="sm" variant="outline" onClick={() => handleDownload(file.file_url, file.file_name)}>
                          <Download className="w-3 h-3 mr-1" /> Download
                        </Button>
                      </div>
                    </div>
                  )}
                  {file.file_type === 'video' && (
                    <div className="space-y-3">
                      <video controls className="rounded-lg w-full max-h-80">
                        <source src={file.file_url} />
                      </video>
                      <div className="flex items-center gap-2">
                        <Play className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm flex-1">{file.file_name}</span>
                        <Button size="sm" variant="outline" onClick={() => handleDownload(file.file_url, file.file_name)}>
                          <Download className="w-3 h-3 mr-1" /> Download
                        </Button>
                      </div>
                    </div>
                  )}
                  {file.file_type === 'text' && file.caption && (
                    <div className="space-y-3">
                      <div className="bg-muted p-4 rounded-lg">
                        <pre className="whitespace-pre-wrap text-sm font-sans">{file.caption}</pre>
                      </div>
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm flex-1">{file.file_name}</span>
                        <Button size="sm" variant="outline" onClick={() => handleCopyCaption(file.caption!)}>
                          <Copy className="w-3 h-3 mr-1" /> Copy
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-8">Belum ada file dalam materi ini</p>
        )}
      </div>
    </MemberLayout>
  );
};

export default MemberMaterialDetail;
