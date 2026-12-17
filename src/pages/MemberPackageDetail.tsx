import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MemberLayout } from '@/components/member/MemberLayout';
import {
  useMyPackageDetail, fetchPackageSkillContent, type PackageItem,
} from '@/hooks/usePackages';
import { downloadMarkdownSkill } from '@/lib/markdownDownload';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
  ArrowLeft, Bot, Download, Copy, ExternalLink, FileDown, Link2,
  PlayCircle, FileText, KeyRound, Lock, Loader2, Check,
} from 'lucide-react';

const itemIcon = (type: PackageItem['item_type']) => {
  switch (type) {
    case 'ai_skill': return Bot;
    case 'file': return FileDown;
    case 'link': return Link2;
    case 'video': return PlayCircle;
    case 'text': return FileText;
    case 'license': return KeyRound;
    default: return FileText;
  }
};

const itemTypeLabel = (type: PackageItem['item_type']) => {
  switch (type) {
    case 'ai_skill': return 'AI Skill';
    case 'file': return 'File';
    case 'link': return 'Tautan';
    case 'video': return 'Video';
    case 'text': return 'Panduan';
    case 'license': return 'Lisensi';
    default: return type;
  }
};

const MemberPackageDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, error } = useMyPackageDetail(id);
  const { toast } = useToast();
  const [busyItem, setBusyItem] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const copyText = async (text: string, label: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
      toast({ title: 'Disalin!', description: label });
    } catch {
      toast({ title: 'Gagal menyalin', description: 'Salin manual teksnya ya.', variant: 'destructive' });
    }
  };

  const handleSkill = async (item: PackageItem, mode: 'download' | 'copy') => {
    if (!id || (!item.ai_skill_id && !item.content)) return;
    setBusyItem(item.id);
    try {
      // Isi tempel langsung di item menang atas isi dari menu AI Skills.
      const skill = item.content
        ? { title: item.title, skill_content: item.content }
        : await fetchPackageSkillContent(id, item.ai_skill_id!);
      if (!skill.skill_content) {
        toast({ title: 'Isi skill masih kosong', description: 'Hubungi admin untuk melengkapinya.', variant: 'destructive' });
        return;
      }
      if (mode === 'download') {
        downloadMarkdownSkill(skill.title || item.title, skill.skill_content);
        toast({ title: 'Skill diunduh', description: item.title });
      } else {
        await copyText(skill.skill_content, item.title, item.id);
      }
    } catch (e: any) {
      toast({
        title: 'Gagal mengambil isi skill',
        description: e.message?.includes('FORBIDDEN')
          ? 'Kamu tidak punya akses ke paket ini.'
          : 'Coba lagi sebentar lagi, atau hubungi admin.',
        variant: 'destructive',
      });
    } finally {
      setBusyItem(null);
    }
  };

  if (isLoading) {
    return (
      <MemberLayout>
        <div className="space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      </MemberLayout>
    );
  }

  if (error || !data?.pkg) {
    return (
      <MemberLayout>
        <div className="border rounded-xl p-8 text-center space-y-3">
          <Lock className="w-10 h-10 mx-auto text-muted-foreground" />
          <p className="font-medium">Paket ini tidak bisa dibuka</p>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Mungkin kamu belum membeli paket ini, aksesnya sudah berakhir, atau paketnya
            sedang tidak aktif. Kalau kamu merasa sudah membeli, hubungi admin dengan
            menyertakan email pembelianmu.
          </p>
          <Button asChild variant="outline">
            <Link to="/member/packages"><ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke Paket Saya</Link>
          </Button>
        </div>
      </MemberLayout>
    );
  }

  const { pkg, items, license } = data;

  return (
    <MemberLayout>
      <div className="space-y-6">
        <div>
          <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
            <Link to="/member/packages"><ArrowLeft className="w-4 h-4 mr-1" /> Paket Saya</Link>
          </Button>
          <div className="flex flex-col sm:flex-row gap-4">
            {pkg.image_url && (
              <img src={pkg.image_url} alt={pkg.title} className="sm:w-56 h-36 object-cover rounded-xl border" />
            )}
            <div>
              <h1 className="text-2xl font-bold">{pkg.title}</h1>
              {pkg.description && <p className="text-sm text-muted-foreground mt-1">{pkg.description}</p>}
              <p className="text-xs text-muted-foreground mt-2">
                Ikuti isinya berurutan dari langkah pertama sampai terakhir.
              </p>
            </div>
          </div>
        </div>

        {items.length === 0 && (
          <div className="border rounded-xl p-6 text-sm text-muted-foreground">
            Isi paket ini sedang disiapkan admin. Cek lagi nanti ya.
          </div>
        )}

        <div className="space-y-3">
          {items.map((item) => {
            const Icon = itemIcon(item.item_type);
            const busy = busyItem === item.id;
            return (
              <div key={item.id} className="border rounded-xl p-4 bg-card">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-primary/10 p-2 shrink-0">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.step_label && <Badge>{item.step_label}</Badge>}
                      <Badge variant="outline">{itemTypeLabel(item.item_type)}</Badge>
                      <h2 className="font-semibold">{item.title}</h2>
                    </div>
                    {item.description && (
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    )}

                    {item.item_type === 'text' && item.content && (
                      <div className="text-sm whitespace-pre-wrap border rounded-lg p-3 bg-muted/30">
                        {item.content}
                      </div>
                    )}

                    {item.item_type === 'license' && (
                      license ? (
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <code className="border rounded-lg px-3 py-2 font-mono text-sm bg-muted/40">
                              {license.license_key}
                            </code>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => copyText(license.license_key, 'Kunci lisensi', item.id)}
                            >
                              {copied === item.id
                                ? <Check className="w-4 h-4 mr-1" />
                                : <Copy className="w-4 h-4 mr-1" />}
                              Salin Kunci
                            </Button>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Status: {license.status === 'active' ? 'Aktif' : 'Dicabut'} ·
                            Maksimal {license.max_devices} perangkat. Jangan bagikan kunci ini ke orang lain.
                          </p>
                          {item.content && (
                            <div className="text-sm whitespace-pre-wrap border rounded-lg p-3 bg-muted/30">
                              {item.content}
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          Kunci lisensimu belum terbit. Hubungi admin ya.
                        </p>
                      )
                    )}

                    <div className="flex flex-wrap gap-2 pt-1">
                      {item.item_type === 'ai_skill' && (item.ai_skill_id || item.content) && (
                        <>
                          <Button size="sm" disabled={busy} onClick={() => handleSkill(item, 'download')}>
                            {busy
                              ? <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                              : <Download className="w-4 h-4 mr-1" />}
                            Unduh .md
                          </Button>
                          <Button size="sm" variant="outline" disabled={busy} onClick={() => handleSkill(item, 'copy')}>
                            {copied === item.id
                              ? <Check className="w-4 h-4 mr-1" />
                              : <Copy className="w-4 h-4 mr-1" />}
                            Salin Isi Skill
                          </Button>
                        </>
                      )}
                      {(item.item_type === 'file' || item.item_type === 'link' || item.item_type === 'video'
                        || item.item_type === 'ai_skill') && item.url && (
                        <Button asChild size="sm">
                          <a href={item.url} target="_blank" rel="noopener noreferrer">
                            {item.item_type === 'video'
                              ? <PlayCircle className="w-4 h-4 mr-1" />
                              : item.item_type === 'file'
                                ? <FileDown className="w-4 h-4 mr-1" />
                                : <ExternalLink className="w-4 h-4 mr-1" />}
                            {item.item_type === 'video' ? 'Tonton Video'
                              : item.item_type === 'link' ? 'Buka Tautan' : 'Unduh File'}
                          </a>
                        </Button>
                      )}
                      {item.item_type === 'text' && item.content && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyText(item.content!, item.title, item.id)}
                        >
                          {copied === item.id
                            ? <Check className="w-4 h-4 mr-1" />
                            : <Copy className="w-4 h-4 mr-1" />}
                          Salin Panduan
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {pkg.has_license && license && !items.some((i) => i.item_type === 'license') && (
          <div className="border rounded-xl p-4 bg-card space-y-2">
            <h2 className="font-semibold flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-primary" /> Kunci Lisensi Kamu
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <code className="border rounded-lg px-3 py-2 font-mono text-sm bg-muted/40">
                {license.license_key}
              </code>
              <Button size="sm" variant="outline" onClick={() => copyText(license.license_key, 'Kunci lisensi', 'license-fallback')}>
                <Copy className="w-4 h-4 mr-1" /> Salin Kunci
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Status: {license.status === 'active' ? 'Aktif' : 'Dicabut'} ·
              Maksimal {license.max_devices} perangkat.
            </p>
          </div>
        )}
      </div>
    </MemberLayout>
  );
};

export default MemberPackageDetail;
