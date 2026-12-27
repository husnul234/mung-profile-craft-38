import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { PackageModule } from '@/hooks/usePackages';
import {
  RECIPES, VISUAL_STYLES, buildCombinedWavesMarkdown, buildComposerWaves, composerWarnings,
  resolveWizard, visualStyleOf,
  type ComposerVars, type WizardAnswers,
} from '@/lib/gasproComposer';
import {
  AlertTriangle, ArrowLeft, ArrowRight, Check, Copy, Download, Eye,
  FolderGit2, Layers, RotateCcw, Search, Sparkles,
} from 'lucide-react';

/**
 * GASPro Fase 1 di member area: Brainstorm Wizard (tanya-jawab pilihan
 * klik -> resep proyek) dan Prompt Composer (variabel sekali isi +
 * pilihan modul -> prompt proyek siap salin ke AI member, otomatis
 * dipecah jadi gelombang bila modulnya banyak).
 * Tanpa OAuth dan tanpa biaya token dari kami; AI member yang
 * mengeksekusi prompt-nya (Jalur A manual / Jalur B Antigravity).
 */

interface SharedProps {
  modules: PackageModule[];
  cartModuleIds: string[];
  setCartModuleIds: (ids: string[]) => void;
  vars: ComposerVars;
  setVars: (vars: ComposerVars) => void;
  copyText: (text: string, label: string, key: string) => void;
  copied: string | null;
  recipeLabel?: string | null;
  setRecipeLabel?: (label: string | null) => void;
}


/** Ringkasan pendek deskripsi modul untuk kartu Composer (maks ~140 karakter).
 * Deskripsi penuh tetap tampil di Library Modul Siap Pasang; prompt hasil
 * composer tidak memakai ringkasan ini. */
export function shortModuleSummary(description?: string | null): string {
  if (!description) return '';
  let text = description.replace(/\s+/g, ' ').trim();
  for (const marker of [' Prasyarat:', ' Cara pakai:', ' Nempel ke Boilerplate']) {
    const idx = text.indexOf(marker);
    if (idx > 40) text = text.slice(0, idx).trim();
  }
  if (text.length <= 140) return text;
  const cut = text.slice(0, 140);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 80 ? lastSpace : 140).trimEnd()}…`;
}

const COLOR_SWATCHES = ['#0ea5e9', '#2563eb', '#059669', '#16a34a', '#d97706', '#dc2626', '#7c3aed', '#0f766e'];

/* ---------------- Brainstorm Wizard ---------------- */

export const GasproWizard = ({
  modules, setCartModuleIds, vars, setVars, setRecipeLabel, onGoComposer, onGoTemplates, onGoPreview,
}: SharedProps & { onGoComposer: () => void; onGoTemplates?: () => void; onGoPreview?: () => void }) => {
  const [answers, setAnswers] = useState<WizardAnswers>({});
  const [step, setStep] = useState(0);
  const [showSummary, setShowSummary] = useState(false);

  const needOptions = useMemo(() => {
    const pool = answers.audience
      ? RECIPES.filter((r) => r.audience === answers.audience)
      : RECIPES;
    // Resep lintas audiens yang selalu relevan ikut ditawarkan.
    const extra = RECIPES.filter(
      (r) => ['pendaftaran', 'data-besar', 'landing', 'inventaris', 'sertifikat', 'laporan'].includes(r.id)
        && !pool.some((p) => p.id === r.id),
    );
    return [...pool, ...extra];
  }, [answers.audience]);

  const steps: Array<{
    key: keyof WizardAnswers;
    question: string;
    options: Array<{ value: string; label: string; hint?: string }>;
  }> = [
    {
      key: 'audience',
      question: 'Aplikasi ini untuk siapa?',
      options: [
        { value: 'guru', label: 'Guru / sekolah' },
        { value: 'umkm', label: 'UMKM / toko / usaha' },
        { value: 'umum', label: 'Umum / komunitas' },
      ],
    },
    {
      key: 'recipeId',
      question: 'Kebutuhan utamanya apa?',
      options: needOptions.map((r) => ({ value: r.id, label: r.needLabel })),
    },
    {
      key: 'filler',
      question: 'Siapa yang mengisi data?',
      options: [
        { value: 'admin', label: 'Admin saja' },
        { value: 'petugas', label: 'Admin + petugas', hint: 'akses petugas dibatasi' },
        { value: 'publik', label: 'Publik / siswa / pelanggan ikut mengisi' },
      ],
    },
    {
      key: 'publicView',
      question: 'Data perlu ditampilkan ke publik?',
      options: [
        { value: 'ya', label: 'Ya, ada halaman katalog/landing' },
        { value: 'tidak', label: 'Tidak, internal saja' },
      ],
    },
    {
      key: 'upload',
      question: 'Perlu unggah foto atau berkas?',
      options: [
        { value: 'ya', label: 'Ya, unggah foto/berkas' },
        { value: 'tidak', label: 'Tidak perlu' },
      ],
    },
    {
      key: 'printQr',
      question: 'Perlu cetak atau QR verifikasi?',
      options: [
        { value: 'cetak', label: 'Cetak PDF' },
        { value: 'qr', label: 'QR verifikasi' },
        { value: 'keduanya', label: 'Keduanya' },
        { value: 'tidak', label: 'Tidak perlu' },
      ],
    },
    {
      key: 'notify',
      question: 'Perlu kirim WhatsApp atau email?',
      options: [
        { value: 'wa', label: 'Tombol WhatsApp' },
        { value: 'email', label: 'Email massal' },
        { value: 'tidak', label: 'Tidak perlu' },
      ],
    },
    {
      key: 'volume',
      question: 'Data kira-kira berapa banyak?',
      options: [
        { value: 'kecil', label: 'Di bawah 1.000 baris' },
        { value: 'besar', label: 'Di atas 1.000 baris', hint: 'kami sarankan mode server' },
      ],
    },
    {
      key: 'style',
      question: 'Tampilannya mau seperti apa?',
      options: [
        { value: 'rapi', label: 'Rapi profesional' },
        { value: 'efek', label: 'Ada efek visual ringan', hint: 'bisa dimatikan admin' },
      ],
    },
  ];

  const result = useMemo(() => resolveWizard(modules, answers), [modules, answers]);
  const current = steps[step];
  const appliedRef = useRef<string>('');

  // Pasang resep ke Composer begitu ringkasan tampil, bukan hanya saat
  // tombol Lanjut diklik: pindah lewat sidebar/Berikutnya tetap terisi.
  useEffect(() => {
    if (!showSummary || !result) return;
    const key = result.picks.map((p) => p.mod.id).join(',');
    if (appliedRef.current === key) return;
    appliedRef.current = key;
    setCartModuleIds(result.picks.map((p) => p.mod.id));
    setRecipeLabel?.(result.recipe.title);
    setVars({
      ...vars,
      appName: vars.appName.trim() ? vars.appName : result.recipe.appNameSuggestion,
      boilerplate: result.boilerplate,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showSummary, result]);

  const choose = (value: string) => {
    const next = { ...answers, [current.key]: value } as WizardAnswers;
    if (current.key === 'audience') delete next.recipeId;
    setAnswers(next);
    if (step < steps.length - 1) setStep(step + 1);
    else setShowSummary(true);
  };

  const restart = () => {
    appliedRef.current = '';
    setAnswers({});
    setStep(0);
    setShowSummary(false);
  };

  const continueToComposer = () => {
    if (!result) return;
    setCartModuleIds(result.picks.map((p) => p.mod.id));
    setRecipeLabel?.(result.recipe.title);
    setVars({
      ...vars,
      appName: vars.appName.trim() ? vars.appName : result.recipe.appNameSuggestion,
      boilerplate: result.boilerplate,
    });
    onGoComposer();
  };

  if (showSummary && result) {
    return (
      <div className="space-y-4">
        <div className="border border-primary/50 bg-primary/5 rounded-xl p-4 space-y-2">
          <h3 className="font-semibold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" /> Resep proyekmu: {result.recipe.title}
          </h3>
          <p className="text-sm text-muted-foreground">
            Fondasi: {result.boilerplate === 'admin' ? 'Boilerplate varian Admin saja' : 'Boilerplate varian Publik + Admin'}.
            {' '}{result.picks.length} modul Library disarankan. Ini saran awal — di Prompt Composer kamu masih bisa
            menambah atau mengurangi modulnya sebelum prompt dibuat. Modul resep ini sudah otomatis terpasang di Prompt Composer.
          </p>
        </div>
        <ul className="space-y-2">
          {result.picks.map(({ mod, reason }) => (
            <li key={mod.id} className="flex items-start gap-2.5 border rounded-lg px-3 py-2.5 bg-background/60">
              <Check className="w-4 h-4 mt-0.5 shrink-0 text-emerald-500" />
              <span className="text-sm leading-relaxed">
                <strong className="font-semibold">{mod.title}</strong>
                {mod.category ? <Badge variant="outline" className="ml-2 align-middle">{mod.category}</Badge> : null}
                <span className="block text-muted-foreground">{reason}</span>
              </span>
            </li>
          ))}
        </ul>
        {result.missing.length > 0 && (
          <p className="text-sm border border-amber-500/50 bg-amber-500/10 rounded-lg p-3 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
            {result.missing.length} modul resep belum ada di katalog paketmu, jadi dilewati.
            Resep tetap bisa jalan dengan modul yang tersedia.
          </p>
        )}
        {result.notes.map((note) => (
          <p key={note} className="text-sm border border-amber-500/50 bg-amber-500/10 rounded-lg p-3 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" /> {note}
          </p>
        ))}
        <div className="flex flex-wrap gap-2">
          {onGoPreview && (
            <Button className="min-h-[44px]" onClick={onGoPreview}>
              <Eye className="w-4 h-4 mr-1" /> Lihat Preview Mock
            </Button>
          )}
          <Button variant={onGoPreview ? 'outline' : 'default'} className="min-h-[44px]" onClick={continueToComposer}>
            Lanjut ke Prompt Composer <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
          <Button variant="outline" className="min-h-[44px]" onClick={restart}>
            <RotateCcw className="w-4 h-4 mr-1" /> Ulangi Wizard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Pertanyaan {step + 1} dari {steps.length}</span>
          <span>{Math.round(((step + 1) / steps.length) * 100)}%</span>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden" aria-hidden="true">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>
      <h3 className="text-base sm:text-lg font-semibold leading-snug">{current.question}</h3>
      <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label={current.question}>
        {current.options.map((option) => {
          const active = answers[current.key] === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => choose(option.value)}
              className={`min-h-[52px] rounded-xl border px-4 py-3 text-left text-sm font-medium leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                active
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background/60 hover:border-primary/60'
              }`}
            >
              {option.label}
              {option.hint && (
                <span className={`block text-xs font-normal mt-0.5 ${active ? 'opacity-85' : 'text-muted-foreground'}`}>
                  {option.hint}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline" className="min-h-[44px]" disabled={step === 0}
          onClick={() => setStep(Math.max(0, step - 1))}
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Kembali
        </Button>
        <Button variant="ghost" className="min-h-[44px]" onClick={onGoComposer}>
          Saya sudah tahu, langsung Prompt Composer
        </Button>
        {onGoTemplates && (
          <Button variant="ghost" className="min-h-[44px]" onClick={onGoTemplates}>
            <FolderGit2 className="w-4 h-4 mr-1" /> Mulai dari Template
          </Button>
        )}
      </div>
    </div>
  );
};

/* ---------------- Prompt Composer ---------------- */

export const GasproComposer = ({
  modules, cartModuleIds, setCartModuleIds, vars, setVars, copyText, copied, recipeLabel, onGoPreview,
}: SharedProps & { onGoPreview?: () => void }) => {
  const [search, setSearch] = useState('');
  const selected = useMemo(
    () => cartModuleIds.map((id) => modules.find((m) => m.id === id)).filter(Boolean) as PackageModule[],
    [cartModuleIds, modules],
  );
  const warnings = useMemo(() => composerWarnings(modules, selected), [modules, selected]);
  const waves = useMemo(() => buildComposerWaves(vars, selected, modules), [vars, selected, modules]);
  const combinedMarkdown = useMemo(() => buildCombinedWavesMarkdown(vars, waves), [vars, waves]);
  const appNameMissing = !vars.appName.trim();

  const categories = useMemo(() => {
    const map = new Map<string, PackageModule[]>();
    for (const mod of modules) {
      const cat = mod.category || 'Lainnya';
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(mod);
    }
    return Array.from(map.entries());
  }, [modules]);

  const query = search.trim().toLowerCase();
  const toggle = (mod: PackageModule) => {
    setCartModuleIds(
      cartModuleIds.includes(mod.id)
        ? cartModuleIds.filter((id) => id !== mod.id)
        : [...cartModuleIds, mod.id],
    );
  };

  const downloadPrompt = () => {
    const blob = new Blob([combinedMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = (vars.appName.trim() || 'aplikasi-gaspro')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    a.href = url;
    a.download = `prompt-proyek-${slug}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const inputClass = 'w-full min-h-[44px] rounded-lg border bg-background px-3 text-sm';
  const labelClass = 'block text-sm font-medium mb-1.5';

  return (
    <div className="space-y-5">
      {recipeLabel && selected.length > 0 && (
        <p className="text-sm border border-emerald-500/50 bg-emerald-500/10 rounded-lg p-3 flex items-start gap-2">
          <Check className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          Resep dari Brainstorm Wizard terpasang: <strong>{recipeLabel}</strong> — {selected.length} modul sudah dipilih otomatis.
          Kamu tinggal cek variabel di bawah, boleh tambah/kurangi modul, lalu salin prompt-nya.
        </p>
      )}
      <p className="text-sm text-muted-foreground leading-relaxed">
        Isi variabel sekali, pilih modulnya, lalu salin prompt-nya ke AI kamu (Jalur A manual atau
        Jalur B Antigravity). Bila modulnya banyak, prompt otomatis dipecah jadi beberapa
        <strong className="text-foreground"> gelombang</strong> berurutan prasyarat — fondasi + modul inti dulu,
        visual terakhir — supaya tidak terpotong saat ditempel. Tempel satu gelombang, uji, baru lanjut
        gelombang berikutnya. Isian di sini tidak disimpan ke server; PIN tidak disimpan di mana pun.
      </p>

      <section aria-label="Variabel proyek" className="space-y-3">
        <h3 className="font-semibold flex items-center gap-2">
          <Layers className="w-5 h-5 text-primary" /> 1. Variabel proyek
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="composer-app-name" className={labelClass}>Nama aplikasi *</label>
            <input
              id="composer-app-name" value={vars.appName}
              onChange={(e) => setVars({ ...vars, appName: e.target.value })}
              placeholder="mis. Presensi Kelas 7A" className={inputClass}
              aria-invalid={appNameMissing}
            />
            {appNameMissing && (
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                Nama aplikasi wajib diisi sebelum prompt disalin.
              </p>
            )}
          </div>
          <div>
            <label htmlFor="composer-institution" className={labelClass}>Nama instansi / usaha</label>
            <input
              id="composer-institution" value={vars.institution}
              onChange={(e) => setVars({ ...vars, institution: e.target.value })}
              placeholder="mis. SMP Negeri 1 Contoh / Toko Berkah" className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="composer-sheet" className={labelClass}>Nama sheet utama</label>
            <input
              id="composer-sheet" value={vars.mainSheet}
              onChange={(e) => setVars({ ...vars, mainSheet: e.target.value })}
              placeholder="mis. DataSiswa (kosong = AI yang menentukan)" className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="composer-pin" className={labelClass}>PIN awal admin (opsional)</label>
            <input
              id="composer-pin" value={vars.initialPin} inputMode="numeric" autoComplete="off"
              onChange={(e) => setVars({ ...vars, initialPin: e.target.value.replace(/\D/g, '').slice(0, 8) })}
              placeholder="Kosong = atur PIN pertama sesudah deploy" className={inputClass}
            />
            <p className="text-xs text-muted-foreground mt-1">
              PIN hanya masuk teks prompt bila kamu mengisinya, tidak disimpan. Ganti PIN sesudah deploy pertama.
            </p>
          </div>
        </div>
        <div>
          <span className={labelClass}>Warna identitas</span>
          <div className="flex flex-wrap items-center gap-2">
            {COLOR_SWATCHES.map((color) => (
              <button
                key={color} type="button" aria-label={`Warna ${color}`}
                aria-pressed={vars.color === color}
                onClick={() => setVars({ ...vars, color })}
                className={`h-11 w-11 rounded-full border-2 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  vars.color === color ? 'border-foreground scale-110' : 'border-border'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
            <input
              type="color" value={vars.color} aria-label="Pilih warna sendiri"
              onChange={(e) => setVars({ ...vars, color: e.target.value })}
              className="h-11 w-14 rounded-lg border bg-background p-1 cursor-pointer"
            />
            <code className="text-sm font-mono">{vars.color}</code>
          </div>
        </div>
        <div>
          <span className={labelClass}>Fondasi boilerplate</span>
          <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Fondasi boilerplate">
            {([
              { value: 'admin', label: 'Admin saja', hint: 'aplikasi internal, semua halaman terkunci PIN' },
              { value: 'publik-admin', label: 'Publik + Admin', hint: 'ada halaman publik/form, admin tetap terkunci PIN' },
            ] as const).map((option) => (
              <button
                key={option.value} type="button" role="radio"
                aria-checked={vars.boilerplate === option.value}
                onClick={() => setVars({ ...vars, boilerplate: option.value })}
                className={`min-h-[52px] rounded-xl border px-4 py-3 text-left text-sm font-medium leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  vars.boilerplate === option.value
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background/60 hover:border-primary/60'
                }`}
              >
                {option.label}
                <span className={`block text-xs font-normal mt-0.5 ${
                  vars.boilerplate === option.value ? 'opacity-85' : 'text-muted-foreground'
                }`}>
                  {option.hint}
                </span>
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-1.5">
            ZIP boilerplate-nya diunduh dari kartu Bonus Template di paket ini, bukan dari link repo.
          </p>
        </div>
        <div>
          <span className={labelClass}>Gaya visual resmi</span>
          <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Gaya visual resmi">
            {VISUAL_STYLES.map((option) => (
              <button
                key={option.id} type="button" role="radio"
                aria-checked={visualStyleOf(vars.style).id === option.id}
                onClick={() => setVars({ ...vars, style: option.id })}
                className={`min-h-[52px] rounded-xl border px-4 py-3 text-left text-sm font-medium leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  visualStyleOf(vars.style).id === option.id
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background/60 hover:border-primary/60'
                }`}
              >
                {option.label}
                <span className={`block text-xs font-normal mt-0.5 ${
                  visualStyleOf(vars.style).id === option.id ? 'opacity-85' : 'text-muted-foreground'
                }`}>
                  {option.hint}
                </span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <p className="text-xs text-muted-foreground">
              Gaya terpilih masuk ke prompt sebagai aturan gaya.
            </p>
            {onGoPreview && (
              <Button variant="outline" className="min-h-[44px]" onClick={onGoPreview}>
                <Eye className="w-4 h-4 mr-1" /> Lihat Preview Mock
              </Button>
            )}
          </div>
        </div>
      </section>

      <section aria-label="Pilih modul" className="space-y-3">
        <h3 className="font-semibold flex items-center gap-2">
          <Layers className="w-5 h-5 text-primary" /> 2. Pilih modul ({selected.length} terpilih)
        </h3>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari modul..." aria-label="Cari modul composer"
            className="w-full min-h-[44px] rounded-lg border bg-background pl-9 pr-3 text-sm"
          />
        </div>
        {categories.map(([category, mods]) => {
          const visible = mods.filter((mod) =>
            !query || `${mod.title} ${mod.description || ''}`.toLowerCase().includes(query));
          if (!visible.length) return null;
          return (
            <div key={category} className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{category}</h4>
              <div className="grid gap-2 sm:grid-cols-2">
                {visible.map((mod) => {
                  const active = cartModuleIds.includes(mod.id);
                  return (
                    <button
                      key={mod.id} type="button" aria-pressed={active}
                      onClick={() => toggle(mod)}
                      className={`min-h-[52px] rounded-xl border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        active ? 'border-primary bg-primary/10' : 'bg-background/60 hover:border-primary/60'
                      }`}
                    >
                      <span className="flex items-start gap-2">
                        <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                          active ? 'bg-primary border-primary text-primary-foreground' : 'border-border'
                        }`}>
                          {active && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-snug">{mod.title}</span>
                          {mod.description && (
                            <span className="text-xs text-muted-foreground leading-relaxed line-clamp-2 mt-0.5">
                              {shortModuleSummary(mod.description)}
                            </span>
                          )}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
        {selected.length === 0 && (
          <p className="text-sm text-muted-foreground border rounded-lg p-3">
            Belum ada modul dipilih. Prompt tetap bisa dibuat untuk fondasi boilerplate saja,
            atau jalankan Brainstorm Wizard dulu untuk saran resepnya.
          </p>
        )}
      </section>

      {warnings.length > 0 && (
        <section aria-label="Peringatan kombinasi modul" className="space-y-2">
          {warnings.map((warning) => (
            <p key={warning} className="text-sm border border-amber-500/50 bg-amber-500/10 rounded-lg p-3 flex items-start gap-2 leading-relaxed">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" /> {warning}
            </p>
          ))}
        </section>
      )}

      <section aria-label="Prompt proyek per gelombang" className="space-y-3">
        <h3 className="font-semibold flex items-center gap-2 flex-wrap">
          <Layers className="w-5 h-5 text-primary" /> 3. Prompt proyek
          {waves.length > 1 ? ` — ${waves.length} gelombang` : ' utuh'}
          <Badge variant="outline">{selected.length} modul</Badge>
        </h3>
        {waves.length > 1 && (
          <p className="text-sm text-muted-foreground leading-relaxed border rounded-lg p-3">
            Modulmu banyak, jadi prompt-nya dipecah <strong className="text-foreground">{waves.length} gelombang</strong> supaya
            tidak terpotong saat ditempel ke AI. Urutannya: fondasi + modul inti dulu, modul lanjutan,
            visual paling akhir. Cara pakai: salin Gelombang 1, tempel ke AI di folder boilerplate, uji
            hasilnya dan baca laporannya, baru salin gelombang berikutnya. Jangan menempel semua sekaligus.
          </p>
        )}
        {waves.map((wave) => (
          <div key={wave.index} className="border rounded-xl p-3.5 space-y-2.5 bg-background/60">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-semibold text-sm">
                {waves.length > 1 ? `Gelombang ${wave.index} dari ${wave.total}` : 'Prompt proyek utuh'}
                {' — '}{wave.label}
              </h4>
              <Badge variant="outline">{wave.prompt.length.toLocaleString('id-ID')} karakter</Badge>
            </div>
            {wave.modules.length > 0 ? (
              <p className="text-xs text-muted-foreground leading-relaxed">
                Isi: {wave.index === 1 ? 'fondasi boilerplate + ' : ''}
                {wave.modules.map((mod) => mod.title).join(' · ')}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">Isi: fondasi boilerplate saja.</p>
            )}
            <textarea
              readOnly value={wave.prompt} rows={8}
              aria-label={`Prompt gelombang ${wave.index} hasil composer`}
              className="w-full rounded-lg border bg-background p-3 font-mono text-xs leading-relaxed"
              onFocus={(e) => e.target.select()}
            />
            <div className="flex flex-wrap items-center gap-2">
              <Button
                className="min-h-[44px]" disabled={appNameMissing}
                onClick={() => copyText(
                  wave.prompt,
                  waves.length > 1
                    ? `Gelombang ${wave.index} dari ${wave.total} — ${vars.appName.trim()}`
                    : `Prompt proyek ${vars.appName.trim()} (${selected.length} modul)`,
                  `composer-wave-${wave.index}`,
                )}
              >
                {copied === `composer-wave-${wave.index}`
                  ? <Check className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
                {waves.length > 1 ? `Salin Gelombang ${wave.index}` : 'Salin Prompt Proyek'}
              </Button>
              {waves.length > 1 && (
                <span className="text-xs text-muted-foreground">
                  {wave.index < wave.total
                    ? `Tempel, uji, baca laporan AI, baru lanjut Gelombang ${wave.index + 1}.`
                    : 'Gelombang terakhir: tempel sesudah gelombang sebelumnya lulus uji.'}
                </span>
              )}
            </div>
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="min-h-[44px]" disabled={appNameMissing} onClick={downloadPrompt}>
            <Download className="w-4 h-4 mr-1" />
            {waves.length > 1 ? `Unduh .md gabungan (${waves.length} gelombang)` : 'Unduh .md'}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Tempel prompt ini ke AI kamu di folder boilerplate. AI akan bekerja bertahap dan melapor tiap
          tahap; baca ringkasannya sebelum menyetujui perubahan. Hasilnya tetap perlu kamu uji sendiri
          sebelum dipakai sungguhan.
        </p>
      </section>
    </div>
  );
};
