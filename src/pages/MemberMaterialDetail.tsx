import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MemberLayout } from '@/components/member/MemberLayout';
import { usePromoMaterials } from '@/hooks/usePromoMaterials';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { useProfile } from '@/hooks/useProfile';
import { TierBadge } from '@/components/member/TierBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Download, Copy, Check, Play, Image, FileText, Lock, ExternalLink } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Text content card with copy button (similar to Bank Prompt)
function TextContentCard({ label, content }: { label: string; content: string }) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast({ title: 'Teks berhasil disalin!', duration: 2000 });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: 'Gagal menyalin teks', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">{label}</span>
        </div>
        <Button size="sm" variant="outline" onClick={handleCopy}>
          {copied ? <Check className="w-3 h-3 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
          {copied ? 'Tersalin' : 'Salin'}
        </Button>
      </div>
      <div className="bg-muted rounded-lg p-4 max-h-96 overflow-y-auto">
        <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed">{content}</pre>
      </div>
    </div>
  );
}

const MemberMaterialDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { materialsQuery, filesQuery } = usePromoMaterials();
  const filesData = filesQuery(id || '');
  const { toast } = useToast();
  const { profile } = useMemberAuth();
  const { data: profileConfig } = useProfile();

  const material = materialsQuery.data?.find(m => m.id === id);
  const userTier = profile?.tier || 'free';

  const tierGte = (userTier: string, requiredTier: string) => {
    if (requiredTier === 'free') return true;
    if (requiredTier === 'premium') return userTier === 'premium' || userTier === 'vip';
    if (requiredTier === 'vip') return userTier === 'vip';
    return false;
  };

  const isLocked = material ? !tierGte(userTier, material.min_tier) : false;

  const whatsappLink = profileConfig?.whatsapp
    ? `https://wa.me/${profileConfig.whatsapp.replace(/[^0-9]/g, '')}?text=Halo%20admin,%20saya%20ingin%20upgrade%20membership%20saya.`
    : null;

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
          <Button variant="link" onClick={() => navigate('/member/promo-materials')}>Kembali</Button>
        </div>
      </MemberLayout>
    );
  }

  if (isLocked) {
    return (
      <MemberLayout>
        <div className="space-y-6">
          <Button variant="ghost" size="sm" onClick={() => navigate('/member/promo-materials')}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Kembali
          </Button>
          <div className="text-center py-12 space-y-4">
            <Lock className="w-16 h-16 mx-auto text-muted-foreground" />
            <h2 className="text-xl font-bold">Materi Terkunci</h2>
            <p className="text-muted-foreground">
              Materi "{material.title}" membutuhkan level <TierBadge tier={material.min_tier} size="lg" />.
              <br />Silakan hubungi admin untuk upgrade membership Anda.
            </p>
            {whatsappLink && (
              <Button asChild>
                <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                  Hubungi via WhatsApp
                </a>
              </Button>
            )}
          </div>
        </div>
      </MemberLayout>
    );
  }

  return (
    <MemberLayout>
      <div className="space-y-6">
        <Button variant="ghost" size="sm" onClick={() => navigate('/member/promo-materials')}>
          <ArrowLeft className="w-4 h-4 mr-1" /> Kembali
        </Button>

        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">{material.title}</h1>
          <TierBadge tier={material.min_tier} size="lg" />
        </div>

        {material.description && (
          <p className="text-muted-foreground">{material.description}</p>
        )}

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
                  {file.file_type === 'text' && (file.content || file.caption) && (
                    <TextContentCard
                      label={file.file_name}
                      content={(file as any).content || file.caption || ''}
                    />
                  )}
                  {file.file_type === 'link' && (
                    <div className="flex items-center gap-2">
                      <ExternalLink className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm flex-1">{file.file_name}</span>
                      {file.caption && <span className="text-xs text-muted-foreground">{file.caption}</span>}
                      <Button size="sm" variant="outline" asChild>
                        <a href={file.file_url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="w-3 h-3 mr-1" /> Buka
                        </a>
                      </Button>
                    </div>
                  )}
                  {file.file_type === 'file' && (
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm flex-1">{file.file_name}</span>
                      {file.caption && <span className="text-xs text-muted-foreground">{file.caption}</span>}
                      <Button size="sm" variant="outline" onClick={() => handleDownload(file.file_url, file.file_name)}>
                        <Download className="w-3 h-3 mr-1" /> Download
                      </Button>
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
