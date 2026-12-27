import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { PackageModule } from '@/hooks/usePackages';
import {
  VISUAL_STYLES, keyOfModule, visualStyleOf,
  type ComposerVars, type ModuleKey, type VisualStyle,
} from '@/lib/gasproComposer';
import {
  ArrowRight, BarChart3, Bell, Eye, FileSpreadsheet, FileText, FormInput,
  LayoutDashboard, Monitor, Package, Printer, QrCode, Search, Settings,
  ShoppingBag, Smartphone, Sparkles, Table2, Trash2, Upload, Users,
} from 'lucide-react';

/**
 * GASPro Fase 2 — Preview Mock: pratinjau tampilan aplikasi hasil
 * resep Wizard / pilihan Composer, sebelum prompt ditempel ke AI.
 * Semua angka dan nama di sini DATA CONTOH fiktif berlabel besar;
 * ini bukan aplikasi jadi dan bukan data asli member. Modul yang
 * dipilih tercermin jujur: yang tidak dipilih tidak ditampilkan.
 */

interface PreviewProps {
  modules: PackageModule[];
  cartModuleIds: string[];
  vars: ComposerVars;
  setVars: (vars: ComposerVars) => void;
  recipeLabel?: string | null;
  onGoComposer?: () => void;
  onGoWizard?: () => void;
}

interface StyleTokens {
  pageBg: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  border: string;
  borderWidth: number;
  radius: number;
  shadow: string;
  headingWeight: number;
  sidebarBg: string;
  sidebarText: string;
}

const TOKENS: Record<VisualStyle, (accent: string) => StyleTokens> = {
  'sekolah-rapi': (accent) => ({
    pageBg: '#f8fafc', surface: '#ffffff', surfaceAlt: '#f1f5f9',
    text: '#0f172a', muted: '#64748b', border: '#e2e8f0', borderWidth: 1,
    radius: 12, shadow: '0 1px 3px rgba(15,23,42,0.08)', headingWeight: 600,
    sidebarBg: '#ffffff', sidebarText: '#334155',
  }),
  'umkm-cerah': (accent) => ({
    pageBg: '#fff7ed', surface: '#ffffff', surfaceAlt: '#ffedd5',
    text: '#431407', muted: '#9a3412', border: '#fed7aa', borderWidth: 1,
    radius: 20, shadow: `0 8px 24px ${accent}33`, headingWeight: 700,
    sidebarBg: accent, sidebarText: '#ffffff',
  }),
  neobrutalism: () => ({
    pageBg: '#fef9c3', surface: '#ffffff', surfaceAlt: '#fde68a',
    text: '#000000', muted: '#404040', border: '#000000', borderWidth: 2,
    radius: 6, shadow: '4px 4px 0 #000000', headingWeight: 800,
    sidebarBg: '#ffffff', sidebarText: '#000000',
  }),
  'gelap-premium': (accent) => ({
    pageBg: '#0b1220', surface: '#131c2e', surfaceAlt: '#1b2740',
    text: '#f1f5f9', muted: '#94a3b8', border: '#26334d', borderWidth: 1,
    radius: 14, shadow: '0 10px 30px rgba(0,0,0,0.45)', headingWeight: 700,
    sidebarBg: '#0e1626', sidebarText: '#cbd5e1',
  }),
};

const EFFECT_LABELS: Partial<Record<ModuleKey, string>> = {
  vis03: 'Typing Text', vis04: 'Confetti', vis05: 'Particle Background',
  vis06: 'Scroll Reveal', vis07: 'Hover Card 3D Tilt',
};

const SAMPLE_ROWS = [
  { name: 'Contoh Data Satu', category: 'Kategori A', status: 'Selesai', amount: 'Rp150.000' },
  { name: 'Contoh Data Dua', category: 'Kategori B', status: 'Proses', amount: 'Rp275.000' },
  { name: 'Contoh Data Tiga', category: 'Kategori A', status: 'Baru', amount: 'Rp90.000' },
];

export const GasproPreviewMock = ({
  modules, cartModuleIds, vars, setVars, recipeLabel, onGoComposer, onGoWizard,
}: PreviewProps) => {
  const [device, setDevice] = useState<'desktop' | 'hp'>('desktop');
  const [view, setView] = useState<'admin' | 'publik'>('admin');
  const isHp = device === 'hp';
  const accent = vars.color || '#0ea5e9';
  const style = visualStyleOf(vars.style);
  const t = TOKENS[style.id](accent);
  const appName = vars.appName.trim() || 'Aplikasi Saya';
  const institution = vars.institution.trim();

  const selected = useMemo(
    () => cartModuleIds.map((id) => modules.find((m) => m.id === id)).filter(Boolean) as PackageModule[],
    [cartModuleIds, modules],
  );
  const keys = useMemo(() => {
    const set = new Set<ModuleKey>();
    for (const mod of selected) {
      const key = keyOfModule(modules, mod);
      if (key) set.add(key);
    }
    return set;
  }, [modules, selected]);
  const has = (key: ModuleKey) => keys.has(key);
  const effects = (Object.keys(EFFECT_LABELS) as ModuleKey[]).filter(has);
  const isPublic = vars.boilerplate === 'publik-admin';
  const showPublic = isPublic && view === 'publik';

  const card: React.CSSProperties = {
    background: t.surface, color: t.text,
    border: `${t.borderWidth}px solid ${t.border}`,
    borderRadius: t.radius, boxShadow: t.shadow,
  };
  const heading: React.CSSProperties = { fontWeight: t.headingWeight, color: t.text };
  const muted: React.CSSProperties = { color: t.muted };
  const accentBtn: React.CSSProperties = {
    background: accent, color: '#ffffff',
    border: `${t.borderWidth}px solid ${style.id === 'neobrutalism' ? '#000' : accent}`,
    borderRadius: style.id === 'umkm-cerah' ? 999 : Math.max(6, t.radius - 4),
    boxShadow: style.id === 'neobrutalism' ? '3px 3px 0 #000' : undefined,
    fontWeight: 600,
  };

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', show: true },
    { icon: Table2, label: 'Data', show: has('data01') || has('data06') || has('data07') || selected.length === 0 },
    { icon: FormInput, label: 'Form Masuk', show: has('form01') },
    { icon: BarChart3, label: 'Laporan', show: has('dash02') || has('dash03') || has('dash04') },
    { icon: ShoppingBag, label: 'Pesanan', show: has('ops02') },
    { icon: Package, label: 'Stok', show: has('ops01') },
    { icon: Users, label: 'Pengguna', show: has('user02') },
    { icon: Settings, label: 'Pengaturan', show: true },
  ].filter((m) => m.show);

  const statCards = [
    { label: 'Total data contoh', value: '128', show: true },
    { label: 'Masuk hari ini', value: '12', show: has('dash01') },
    { label: 'Selesai bulan ini', value: '96', show: has('dash01') },
    { label: 'Perlu ditindaklanjuti', value: '4', show: has('dash01') || has('ops01') },
  ].filter((c) => c.show);

  const actionButtons = [
    { icon: Upload, label: 'Impor CSV/Excel', show: has('data02') },
    { icon: FileSpreadsheet, label: 'Ekspor Excel', show: has('data03') },
    { icon: Printer, label: 'Cetak PDF A4', show: has('data04') },
    { icon: Trash2, label: 'Hapus Massal', show: has('data05') },
    { icon: FileText, label: 'Kirim Email Massal', show: has('comm02') },
  ].filter((b) => b.show);

  const adminBody = (
    <div className="space-y-3 p-3 sm:p-4" style={{ background: t.pageBg }}>
      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-0">
          <p className="text-base leading-tight" style={heading}>Dashboard</p>
          <p className="text-xs" style={muted}>
            {institution ? `${institution} · ` : ''}Data per 08:00 (contoh)
          </p>
        </div>
        <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5" style={{ ...card, boxShadow: 'none' }}>
          <Bell className="w-3.5 h-3.5" /> Admin
          {has('user02') ? ' · Petugas' : ''}
        </span>
      </div>

      <div className={`grid gap-2.5 ${isHp ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'}`}>
        {statCards.map((c) => (
          <div key={c.label} className="p-3" style={card}>
            <p className="text-[11px] leading-snug" style={muted}>{c.label}</p>
            <p className="text-2xl mt-1" style={{ ...heading, color: accent }}>{c.value}</p>
          </div>
        ))}
      </div>

      {(has('dash02') || has('dash04') || has('dash03')) && (
        <div className={`grid gap-2.5 ${isHp ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
          {(has('dash02') || has('dash04')) && (
            <div className="p-3" style={card}>
              <p className="text-sm mb-2" style={heading}>
                {has('dash04') ? 'Rekap per Bulan (contoh)' : 'Grafik per Kategori (contoh)'}
              </p>
              <div className="flex items-end gap-1.5 h-24" aria-hidden="true">
                {[35, 55, 42, 70, 58, 86, 64, 95].map((h, i) => (
                  <div key={i} className="flex-1" style={{
                    height: `${h}%`, background: i === 7 ? accent : `${accent}66`,
                    borderRadius: Math.max(3, t.radius - 8),
                    border: style.id === 'neobrutalism' ? '2px solid #000' : undefined,
                  }} />
                ))}
              </div>
              <p className="text-[11px] mt-1.5" style={muted}>8 periode terakhir, angka contoh</p>
            </div>
          )}
          {has('dash03') && (
            <div className="p-3" style={card}>
              <p className="text-sm mb-2" style={heading}>Komposisi Status (contoh)</p>
              <div className="flex items-center gap-3">
                <div aria-hidden="true" className="h-24 w-24 shrink-0 rounded-full" style={{
                  background: `conic-gradient(${accent} 0 55%, ${accent}88 55% 80%, ${t.surfaceAlt} 80% 100%)`,
                  border: style.id === 'neobrutalism' ? '2px solid #000' : undefined,
                  WebkitMask: 'radial-gradient(circle, transparent 55%, black 56%)',
                  mask: 'radial-gradient(circle, transparent 55%, black 56%)',
                }} />
                <ul className="text-xs space-y-1" style={muted}>
                  <li>Selesai 55%</li><li>Proses 25%</li><li>Baru 20%</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

      {(has('ops01') || has('ops02') || has('ops03')) && (
        <div className="flex flex-wrap gap-2">
          {has('ops01') && (
            <span className="text-xs font-medium px-2.5 py-1.5" style={{ ...card, boxShadow: 'none', color: '#b45309', background: '#fef3c7', borderColor: '#f59e0b' }}>
              Stok menipis: 3 barang contoh
            </span>
          )}
          {has('ops02') && (
            <span className="text-xs font-medium px-2.5 py-1.5" style={{ ...card, boxShadow: 'none' }}>
              Status pesanan: Baru → Proses → Selesai
            </span>
          )}
          {has('ops03') && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5" style={{ ...card, boxShadow: 'none' }}>
              <QrCode className="w-4 h-4" /> QR verifikasi
            </span>
          )}
        </div>
      )}

      <div className="p-3" style={card}>
        <div className="flex flex-wrap items-center gap-2 mb-2.5">
          <p className="text-sm" style={heading}>Data {vars.mainSheet.trim() || 'Utama'} (contoh)</p>
          {has('data08') && <Badge variant="outline" className="text-[10px]">Relasi dua tabel</Badge>}
          {has('data07') && <Badge variant="outline" className="text-[10px]">Mode server</Badge>}
          {has('data06') && <Badge variant="outline" className="text-[10px]">Smart Table</Badge>}
          <span className="ml-auto inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 min-w-[130px]"
            style={{ background: t.surfaceAlt, color: t.muted, borderRadius: Math.max(6, t.radius - 4) }}>
            <Search className="w-3.5 h-3.5" /> Cari data...
          </span>
        </div>
        {isHp ? (
          <div className="space-y-2">
            {SAMPLE_ROWS.map((row) => (
              <div key={row.name} className="p-2.5 text-sm" style={{ background: t.surfaceAlt, borderRadius: Math.max(6, t.radius - 4) }}>
                <p style={heading}>{row.name}</p>
                <p className="text-xs" style={muted}>{row.category} · {row.status} · {row.amount}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm" style={{ color: t.text }}>
              <thead>
                <tr className="text-left text-xs" style={{ color: t.muted }}>
                  <th className="py-1.5 pr-2 font-medium">Nama</th>
                  <th className="py-1.5 pr-2 font-medium">Kategori</th>
                  <th className="py-1.5 pr-2 font-medium">Status</th>
                  <th className="py-1.5 font-medium text-right">Jumlah</th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE_ROWS.map((row) => (
                  <tr key={row.name} style={{ borderTop: `1px solid ${t.border}` }}>
                    <td className="py-2 pr-2">{row.name}</td>
                    <td className="py-2 pr-2" style={muted}>{row.category}</td>
                    <td className="py-2 pr-2">
                      <span className="text-xs font-medium px-2 py-0.5" style={{
                        background: `${accent}22`, color: accent,
                        borderRadius: style.id === 'umkm-cerah' ? 999 : 6,
                      }}>{row.status}</span>
                    </td>
                    <td className="py-2 text-right">{row.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {actionButtons.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {actionButtons.map((b) => (
              <span key={b.label} className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-2"
                style={{ ...card, boxShadow: 'none', background: t.surfaceAlt }}>
                <b.icon className="w-3.5 h-3.5" /> {b.label}
              </span>
            ))}
          </div>
        )}
      </div>

      {(has('form02') || has('form03') || has('form04') || has('comm01')) && (
        <div className="flex flex-wrap gap-2">
          {has('form02') && <span className="text-xs font-medium px-2.5 py-1.5" style={{ ...card, boxShadow: 'none' }}>Unggah foto ke Drive</span>}
          {has('form03') && <span className="text-xs font-medium px-2.5 py-1.5" style={{ ...card, boxShadow: 'none' }}>Tanda tangan digital</span>}
          {has('form04') && <span className="text-xs font-medium px-2.5 py-1.5" style={{ ...card, boxShadow: 'none' }}>Isian rupiah Rp terformat</span>}
          {has('comm01') && (
            <span className="text-xs font-semibold px-3 py-1.5 text-white" style={{ background: '#16a34a', borderRadius: style.id === 'umkm-cerah' ? 999 : Math.max(6, t.radius - 4) }}>
              Kirim WhatsApp (pesan terisi)
            </span>
          )}
        </div>
      )}
    </div>
  );

  const publicBody = (
    <div style={{ background: t.pageBg, color: t.text }}>
      <div className="px-4 py-6 sm:py-8 text-center space-y-2" style={{
        background: has('vis01') ? `linear-gradient(135deg, ${accent}, ${accent}bb)` : t.surface,
        color: has('vis01') ? '#ffffff' : t.text,
        borderBottom: `${t.borderWidth}px solid ${t.border}`,
      }}>
        <p className="text-xl sm:text-2xl leading-tight" style={{ fontWeight: t.headingWeight }}>{appName}</p>
        <p className="text-sm opacity-90">
          {institution || 'Selamat datang'} — halaman publik contoh tampilan
        </p>
        {effects.length > 0 && (
          <div className="flex flex-wrap justify-center gap-1.5 pt-1">
            {effects.map((key) => (
              <span key={key} className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-full"
                style={{ background: 'rgba(255,255,255,0.22)', color: has('vis01') ? '#fff' : t.text }}>
                <Sparkles className="w-3 h-3" /> {EFFECT_LABELS[key]}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="p-3 sm:p-4 space-y-3">
        {has('vis02') && (
          <div className={`grid gap-2.5 ${isHp ? 'grid-cols-1' : 'sm:grid-cols-3'}`}>
            {['Paket Contoh A', 'Paket Contoh B', 'Paket Contoh C'].map((name, i) => (
              <div key={name} className="p-3 text-center" style={card}>
                <p className="text-sm" style={heading}>{name}</p>
                <p className="text-xl my-1" style={{ ...heading, color: accent }}>
                  Rp{['50.000', '100.000', '150.000'][i]}
                </p>
                <p className="text-xs" style={muted}>harga contoh</p>
              </div>
            ))}
          </div>
        )}
        {(has('form01') || isPublic) && (
          <div className="p-3 sm:p-4 space-y-2.5 max-w-md mx-auto w-full" style={card}>
            <p className="text-sm" style={heading}>Form Publik (contoh)</p>
            {['Nama lengkap', 'Nomor WhatsApp', has('form04') ? 'Jumlah (Rp)' : 'Keterangan'].map((label) => (
              <div key={label}>
                <span className="block text-xs font-medium mb-1" style={muted}>{label}</span>
                <span className="block h-10 px-3 py-2.5 text-sm" style={{
                  background: t.surfaceAlt, color: t.muted,
                  border: `${t.borderWidth}px solid ${t.border}`,
                  borderRadius: Math.max(6, t.radius - 4),
                }}>Isi di sini...</span>
              </div>
            ))}
            {has('form02') && (
              <span className="flex items-center gap-2 text-xs font-medium px-3 py-2.5" style={{
                background: t.surfaceAlt, color: t.muted,
                border: `1px dashed ${t.border}`, borderRadius: Math.max(6, t.radius - 4),
              }}>
                <Upload className="w-4 h-4" /> Unggah foto/berkas
              </span>
            )}
            <span className="block text-center text-sm px-4 py-2.5" style={accentBtn}>Kirim</span>
            {has('comm01') && (
              <span className="block text-center text-sm font-semibold px-4 py-2.5 text-white"
                style={{ background: '#16a34a', borderRadius: style.id === 'umkm-cerah' ? 999 : Math.max(6, t.radius - 4) }}>
                Chat WhatsApp
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground leading-relaxed">
        Ini pratinjau tampilan aplikasi hasil {recipeLabel ? <>resep <strong className="text-foreground">{recipeLabel}</strong></> : 'pilihan modulmu'} sebelum
        prompt-nya ditempel ke AI. Nama, warna, fondasi, gaya, dan modulnya mengikuti pilihanmu di
        Brainstorm Wizard / Prompt Composer. Semua angka dan nama di dalam bingkai adalah
        <strong className="text-foreground"> data contoh</strong> — bukan aplikasi jadi dan bukan data aslimu.
      </p>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Ukuran pratinjau">
        {([
          { value: 'desktop', label: 'Desktop', icon: Monitor },
          { value: 'hp', label: 'HP', icon: Smartphone },
        ] as const).map((option) => (
          <Button
            key={option.value} type="button" className="min-h-[44px]"
            variant={device === option.value ? 'default' : 'outline'}
            aria-pressed={device === option.value}
            onClick={() => setDevice(option.value)}
          >
            <option.icon className="w-4 h-4 mr-1" /> {option.label}
          </Button>
        ))}
        {isPublic && (
          <>
            <Button
              type="button" className="min-h-[44px]"
              variant={view === 'admin' ? 'default' : 'outline'}
              aria-pressed={view === 'admin'}
              onClick={() => setView('admin')}
            >
              Halaman Admin
            </Button>
            <Button
              type="button" className="min-h-[44px]"
              variant={view === 'publik' ? 'default' : 'outline'}
              aria-pressed={view === 'publik'}
              onClick={() => setView('publik')}
            >
              Halaman Publik
            </Button>
          </>
        )}
      </div>

      <div>
        <span className="block text-sm font-medium mb-1.5">Gaya visual resmi</span>
        <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Gaya visual resmi">
          {VISUAL_STYLES.map((option) => (
            <button
              key={option.id} type="button" role="radio"
              aria-checked={style.id === option.id}
              onClick={() => setVars({ ...vars, style: option.id })}
              className={`min-h-[52px] rounded-xl border px-4 py-3 text-left text-sm font-medium leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                style.id === option.id
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background/60 hover:border-primary/60'
              }`}
            >
              {option.label}
              <span className={`block text-xs font-normal mt-0.5 ${
                style.id === option.id ? 'opacity-85' : 'text-muted-foreground'
              }`}>
                {option.hint}
              </span>
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-1.5">
          Gaya terpilih otomatis masuk ke prompt Prompt Composer sebagai aturan gaya.
        </p>
      </div>

      {selected.length === 0 && (
        <p className="text-sm border border-amber-500/50 bg-amber-500/10 rounded-lg p-3 leading-relaxed">
          Belum ada modul dipilih, jadi pratinjau ini baru fondasi boilerplate saja.
          Jalankan Brainstorm Wizard untuk resep otomatis, atau pilih modul di Prompt Composer,
          lalu kembali ke sini untuk melihat tampilannya.
        </p>
      )}

      <div className={isHp ? 'max-w-[390px] mx-auto w-full' : 'w-full'}>
        <div className="overflow-hidden border-2 border-border bg-background"
          style={{ borderRadius: isHp ? 28 : 16, boxShadow: '0 12px 40px rgba(15,23,42,0.18)' }}>
          <div className="flex items-center gap-2 px-3 py-2 bg-muted/70 border-b">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </span>
            <span className="text-xs text-muted-foreground truncate">
              {appName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.contoh — {isHp ? 'HP 390px' : 'Desktop'}
            </span>
            <Badge variant="secondary" className="ml-auto shrink-0 text-[10px]">
              <Eye className="w-3 h-3 mr-1" /> CONTOH TAMPILAN
            </Badge>
          </div>
          <p className="text-center text-[11px] font-bold tracking-wide px-3 py-1.5 bg-amber-400 text-amber-950">
            CONTOH TAMPILAN — data contoh fiktif, bukan aplikasi jadi
          </p>
          {showPublic ? publicBody : (
            <div className={isHp ? '' : 'flex'}>
              {!isHp && (
                <aside className="w-44 shrink-0 p-3 space-y-1" style={{
                  background: t.sidebarBg, color: t.sidebarText,
                  borderRight: `${t.borderWidth}px solid ${t.border}`,
                }}>
                  <p className="text-sm px-2 pb-2 leading-tight" style={{ fontWeight: t.headingWeight }}>
                    {appName}
                  </p>
                  {menuItems.map((item, i) => (
                    <span key={item.label} className="flex items-center gap-2 text-sm px-2.5 py-2"
                      style={i === 0 ? {
                        background: accent, color: '#ffffff', fontWeight: 600,
                        borderRadius: Math.max(6, t.radius - 4),
                        border: style.id === 'neobrutalism' ? '2px solid #000' : undefined,
                      } : { borderRadius: Math.max(6, t.radius - 4) }}>
                      <item.icon className="w-4 h-4 shrink-0" /> {item.label}
                    </span>
                  ))}
                  <p className="text-[11px] px-2 pt-2" style={{ opacity: 0.75 }}>
                    {has('user01') ? 'Admin terkunci PIN' : 'Fondasi boilerplate'}
                  </p>
                </aside>
              )}
              <div className="flex-1 min-w-0">
                {isHp && (
                  <div className="flex items-center gap-2 px-3 py-2.5" style={{
                    background: t.sidebarBg, color: t.sidebarText,
                    borderBottom: `${t.borderWidth}px solid ${t.border}`,
                  }}>
                    <span className="text-sm truncate" style={{ fontWeight: t.headingWeight }}>{appName}</span>
                    <span className="ml-auto text-[11px] font-medium px-2 py-1" style={{
                      background: accent, color: '#fff', borderRadius: 999,
                    }}>Dashboard</span>
                  </div>
                )}
                {adminBody}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="text-sm text-muted-foreground leading-relaxed border rounded-lg p-3 space-y-1">
        <p>
          <strong className="text-foreground">{selected.length} modul</strong> tercermin di pratinjau ini
          {selected.length ? `: ${selected.map((m) => m.title).join(' · ')}` : ' (fondasi saja)'}.
        </p>
        <p>
          Fondasi: {isPublic ? 'Publik + Admin' : 'Admin saja'} · Gaya: {style.label} · Warna: {accent}.
          Tampilan hasil AI nanti bisa berbeda detailnya; pratinjau ini untuk membayangkan arahnya,
          bukan janji hasil persis.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {onGoComposer && (
          <Button className="min-h-[44px]" onClick={onGoComposer}>
            Lanjut ke Prompt Composer <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        )}
        {onGoWizard && (
          <Button variant="outline" className="min-h-[44px]" onClick={onGoWizard}>
            Ulangi Brainstorm Wizard
          </Button>
        )}
      </div>
    </div>
  );
};
