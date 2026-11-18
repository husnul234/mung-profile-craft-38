import React, { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import {
  useSocialLockerSettings,
  SocialLockerSettings,
  SocialLockerChannel,
  SocialLockerPlatform,
  SocialLockerSection,
  SOCIAL_LOCKER_SQL,
  resetSocialLockerUnlock,
} from '@/hooks/useSocialLocker';
import { useSocialLocker } from '@/components/SocialLockerProvider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Lock,
  Plus,
  Trash2,
  Save,
  Eye,
  RotateCcw,
  Database,
  Check,
  Sparkles,
  Youtube,
  Instagram,
  MessageCircle,
  Globe,
} from 'lucide-react';
import { toast } from 'sonner';

const SECTION_LABELS: { key: SocialLockerSection; label: string; desc: string }[] = [
  {
    key: 'free_resources',
    label: 'Free Resources (Beranda)',
    desc: 'Link eksternal pada blok Curated Resources di halaman beranda.',
  },
  {
    key: 'free_apps',
    label: 'Free Apps',
    desc: 'Aplikasi gratis (akses publik) di halaman Apps.',
  },
  {
    key: 'free_products',
    label: 'Produk Digital Gratis (Rp 0)',
    desc: 'Produk di katalog Products yang harganya Rp 0 / Gratis.',
  },
  {
    key: 'ai_skills',
    label: 'AI Skills (Publik)',
    desc: 'Tombol akses / download AI Skills yang bertipe akses publik.',
  },
  {
    key: 'github_repos',
    label: 'GitHub Repos (Publik)',
    desc: 'Tombol buka repository GitHub yang bertipe akses publik.',
  },
  {
    key: 'other_resources',
    label: 'Other Resources (Publik)',
    desc: 'Resource tambahan di menu Others yang bertipe akses publik.',
  },
  {
    key: 'tutorials',
    label: 'Tutorials (Publik)',
    desc: 'Opsional — biasanya nonaktif agar video tutorial langsung ditonton.',
  },
];

export default function AdminSocialLocker() {
  const { settings, updateSettings, isUpdating } = useSocialLockerSettings();
  const { openPreview } = useSocialLocker();

  const [form, setForm] = useState<SocialLockerSettings>(settings);
  const [copiedSql, setCopiedSql] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleChannelChange = (
    id: string,
    patch: Partial<SocialLockerChannel>
  ) => {
    setForm((prev) => ({
      ...prev,
      channels: prev.channels.map((ch) =>
        ch.id === id ? { ...ch, ...patch } : ch
      ),
    }));
  };

  const handleAddChannel = () => {
    const newChannel: SocialLockerChannel = {
      id: `ch-${Date.now()}`,
      platform: 'instagram',
      label: 'Instagram @pakhusnul.id',
      action_text: 'Follow IG',
      url: 'https://www.instagram.com/',
      enabled: true,
    };
    setForm((prev) => ({
      ...prev,
      channels: [...prev.channels, newChannel],
    }));
  };

  const handleRemoveChannel = (id: string) => {
    setForm((prev) => ({
      ...prev,
      channels: prev.channels.filter((ch) => ch.id !== id),
    }));
  };

  const handleToggleSection = (key: SocialLockerSection, value: boolean) => {
    setForm((prev) => ({
      ...prev,
      enabled_sections: {
        ...prev.enabled_sections,
        [key]: value,
      },
    }));
  };

  const handleSave = async () => {
    await updateSettings(form);
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SOCIAL_LOCKER_SQL);
    setCopiedSql(true);
    toast.success('Skrip SQL Social Locker disalin ke clipboard!');
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const handleResetBrowserUnlock = () => {
    resetSocialLockerUnlock();
    toast.success('Status unlock browser Anda direset! Sekarang Anda bisa mengetes pop-up di halaman publik.');
  };

  const activeChannelsCount = form.channels.filter((c) => c.enabled && c.url.trim()).length;

  return (
    <AdminLayout title="Social Locker (Follow to Unlock)">
      <div className="space-y-6 max-w-4xl">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground flex items-center gap-2.5">
              <Lock className="w-5 h-5 sm:w-6 sm:h-6 text-primary shrink-0" />
              <span>Social Locker (Follow to Unlock)</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Kunci link download / akses item gratis agar pengunjung mengikuti akun TikTok &amp; YouTube terlebih dahulu (Mode Ringan).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => openPreview(form)}
              className="h-9 text-xs gap-1.5 flex-1 sm:flex-initial"
            >
              <Eye className="w-3.5 h-3.5 text-primary" />
              <span>Preview Pop-up</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopySql}
              className="h-9 text-xs gap-1.5 flex-1 sm:flex-initial"
            >
              {copiedSql ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Database className="w-3.5 h-3.5" />
              )}
              <span>{copiedSql ? 'Tersalin' : 'Salin SQL'}</span>
            </Button>

            <Button
              type="button"
              size="sm"
              onClick={handleSave}
              disabled={isUpdating}
              className="h-9 text-xs font-bold gap-1.5 w-full sm:w-auto"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isUpdating ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
            </Button>
          </div>
        </div>

        {/* Status Global Card */}
        <Card className="rounded-2xl border-primary/25 bg-primary/5">
          <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-sm text-foreground">Aktifkan Social Locker</span>
                <Badge
                  className={
                    form.is_enabled
                      ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-[10px]'
                      : 'bg-muted text-muted-foreground text-[10px]'
                  }
                >
                  {form.is_enabled ? `Aktif (${activeChannelsCount} Sosmed)` : 'Nonaktif'}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Jika aktif, pengunjung yang mengklik tombol akses/download item gratis akan melihat pop-up follow terlebih dahulu.
              </p>
            </div>
            <Switch
              checked={form.is_enabled}
              onCheckedChange={(v) => setForm((prev) => ({ ...prev, is_enabled: v }))}
            />
          </CardContent>
        </Card>

        {/* Daftar Akun Sosmed */}
        <Card className="rounded-2xl">
          <CardHeader className="p-4 sm:p-6 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Daftar Akun Sosial Media Wajib Follow</span>
              </CardTitle>
              <CardDescription className="text-xs mt-1">
                Pengunjung wajib mengklik semua akun yang berstatus aktif sebelum tombol download terbuka.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddChannel}
              className="h-8 text-xs gap-1.5 w-full sm:w-auto shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Akun</span>
            </Button>
          </CardHeader>

          <CardContent className="p-4 sm:p-6 pt-2 space-y-3">
            {form.channels.map((ch, idx) => (
              <div
                key={ch.id}
                className="p-3.5 rounded-xl border border-border bg-muted/20 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] font-mono">
                      Langkah #{idx + 1}
                    </Badge>
                    <Switch
                      checked={ch.enabled}
                      onCheckedChange={(v) => handleChannelChange(ch.id, { enabled: v })}
                    />
                    <span className="text-xs font-medium text-muted-foreground">
                      {ch.enabled ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:bg-destructive/10"
                    onClick={() => handleRemoveChannel(ch.id)}
                    title="Hapus akun ini"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Platform</Label>
                    <Select
                      value={ch.platform}
                      onValueChange={(v) =>
                        handleChannelChange(ch.id, { platform: v as SocialLockerPlatform })
                      }
                    >
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="tiktok">TikTok</SelectItem>
                        <SelectItem value="youtube">YouTube</SelectItem>
                        <SelectItem value="instagram">Instagram</SelectItem>
                        <SelectItem value="whatsapp">WhatsApp Channel</SelectItem>
                        <SelectItem value="threads">Threads</SelectItem>
                        <SelectItem value="other">Lainnya</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Label Tampilan</Label>
                    <Input
                      className="h-9 text-xs"
                      value={ch.label}
                      onChange={(e) => handleChannelChange(ch.id, { label: e.target.value })}
                      placeholder="TikTok @pakhusnul.id"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Teks Tombol</Label>
                    <Input
                      className="h-9 text-xs"
                      value={ch.action_text}
                      onChange={(e) =>
                        handleChannelChange(ch.id, { action_text: e.target.value })
                      }
                      placeholder="Follow TikTok"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">URL Profil / Channel</Label>
                  <Input
                    className="h-9 text-xs font-mono"
                    value={ch.url}
                    onChange={(e) => handleChannelChange(ch.id, { url: e.target.value })}
                    placeholder="https://www.tiktok.com/@pakhusnul.id"
                  />
                </div>
              </div>
            ))}

            {form.channels.length === 0 && (
              <p className="text-xs text-center text-muted-foreground py-6 border border-dashed rounded-xl">
                Belum ada akun sosmed. Klik "Tambah Akun" untuk menambahkan.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Teks & Pengaturan Verifikasi */}
        <Card className="rounded-2xl">
          <CardHeader className="p-4 sm:p-6 pb-3">
            <CardTitle className="text-base">Teks Pop-up &amp; Durasi Verifikasi</CardTitle>
            <CardDescription className="text-xs">
              Sesuaikan teks ajakan dan durasi timer verifikasi Mode Ringan.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-2 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Judul Pop-up</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="text-xs sm:text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Deskripsi / Ajakan Singkat</Label>
              <Textarea
                rows={2}
                value={form.subtitle}
                onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))}
                className="text-xs sm:text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Timer Verifikasi per Langkah (detik)</Label>
                <Input
                  type="number"
                  min={1}
                  max={30}
                  value={form.verify_delay_seconds}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      verify_delay_seconds: Math.max(1, parseInt(e.target.value) || 5),
                    }))
                  }
                />
                <p className="text-[11px] text-muted-foreground">
                  Rekomendasi: 4–6 detik agar cukup waktu pengunjung klik Follow di tab baru.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Ingat Status Unlock (hari)</Label>
                <Input
                  type="number"
                  min={0}
                  max={365}
                  value={form.remember_days}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      remember_days: Math.max(0, parseInt(e.target.value) || 0),
                    }))
                  }
                />
                <p className="text-[11px] text-muted-foreground">
                  Isi <strong>30</strong> agar pengunjung yang sudah follow tidak diminta ulang selama 30 hari. Isi <strong>0</strong> agar muncul setiap klik.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Kategori yang Dikunci */}
        <Card className="rounded-2xl">
          <CardHeader className="p-4 sm:p-6 pb-3">
            <CardTitle className="text-base">Kategori Item Gratis yang Dikunci</CardTitle>
            <CardDescription className="text-xs">
              Pilih halaman / jenis item gratis mana saja yang ingin dipasangi pop-up Follow-to-Unlock.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-2 divide-y divide-border">
            {SECTION_LABELS.map((sec) => (
              <div
                key={sec.key}
                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-foreground">{sec.label}</p>
                  <p className="text-[11px] text-muted-foreground">{sec.desc}</p>
                </div>
                <Switch
                  checked={!!form.enabled_sections?.[sec.key]}
                  onCheckedChange={(v) => handleToggleSection(sec.key, v)}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Footer Testing & Save */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-2xl border bg-card">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetBrowserUnlock}
            className="text-xs gap-1.5 h-9"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Status Unlock Browser Ini (Untuk Tes)</span>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={isUpdating}
            className="text-xs font-bold gap-1.5 h-9"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isUpdating ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
}
