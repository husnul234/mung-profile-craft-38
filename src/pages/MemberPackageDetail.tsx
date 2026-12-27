import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { MemberLayout } from '@/components/member/MemberLayout';
import {
  useMyPackageDetail, useTogglePackageItemProgress, fetchPackageSkillContent,
  fetchPackageVariantSkillContent, youtubeVideoId,
  packageShowsProgress, slugifyPackage, type PackageItem, type PackageTemplate,
  type PackageModule, type PackageSkillVariant,
} from '@/hooks/usePackages';
import { downloadMarkdownSkill } from '@/lib/markdownDownload';
import { GasproComposer, GasproWizard } from '@/components/member/GasproComposerWizard';
import { GasproPreviewMock } from '@/components/member/GasproPreviewMock';
import { defaultComposerVars, type ComposerVars } from '@/lib/gasproComposer';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import {
  ArrowLeft, Bot, Download, Copy, ExternalLink, FileDown, Link2,
  PlayCircle, FileText, KeyRound, Lock, Loader2, Check, CheckCircle2,
  Circle, ChevronDown, ChevronLeft, ChevronRight, List, PanelLeftClose, PanelLeftOpen, PartyPopper,
  FolderGit2, Search, Blocks, ShoppingCart, Plus, Trash2, X, Sparkles, Layers, Eye, PlayCircle as PlayCircleIcon,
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

/** Label chip navigasi: label langkah bila ada, selain itu nomor + judul pendek. */
const chipLabel = (item: PackageItem, index: number) => {
  if (item.step_label) return item.step_label;
  const short = item.title.length > 28 ? `${item.title.slice(0, 28)}…` : item.title;
  return `${index + 1}. ${short}`;
};

/**
 * Siapkan isi panduan untuk dirender sebagai markdown:
 * - penanda internal "[Screenshot: ...]" disembunyikan dari member;
 * - judul teks polos lama yang ditulis kapital (mis. "JALUR A — ...")
 *   dinaikkan menjadi heading agar panduan lama tetap terstruktur.
 */
const prepareGuideMarkdown = (content: string) => {
  const withoutScreenshotNotes = content.replace(/\[Screenshot:[\s\S]*?\]/g, '');
  const lines = withoutScreenshotNotes.split('\n');

  return lines
    .map((raw, index) => {
      const line = raw.trim();
      if (!line || line.startsWith('#') || /^([-*+]|\d+[.)])\s/.test(line)) return raw;

      const previous = lines[index - 1]?.trim();
      const next = lines[index + 1]?.trim();
      const standalone = index === 0 || !previous || !next;
      if (!standalone || line.length > 110 || /[.!?:]$/.test(line)) return raw;

      const withoutParenthetical = line.replace(/\s*\([^)]*\)\s*$/, '');
      const letters = withoutParenthetical.replace(/[^A-Za-zÀ-ÿ]/g, '');
      const uppercaseRatio = letters
        ? letters.replace(/[^A-ZÀ-Þ]/g, '').length / letters.length
        : 0;
      const headingBeforeDash = withoutParenthetical.split(/\s+[—–-]\s+/)[0];
      const dashHeading =
        headingBeforeDash.split(/\s+/).length >= 2 &&
        /^[A-ZÀ-Þ0-9\s]+$/.test(headingBeforeDash);

      if (letters.length >= 4 && (uppercaseRatio >= 0.75 || dashHeading)) {
        return `\n### ${line}\n`;
      }
      return raw;
    })
    .join('\n');
};

/**
 * Render panduan markdown/teks polos sebagai elemen React yang aman.
 * react-markdown tidak merender HTML mentah dari database; tautan juga
 * dibatasi hanya http/https dan dibuka di tab baru.
 */
const GuideText = ({ content, onNavigateItem }: { content: string; onNavigateItem?: (slug: string) => void }) => {
  const markdown = useMemo(() => prepareGuideMarkdown(content), [content]);

  return (
    <div className="max-w-3xl text-[15px] border rounded-lg px-4 py-4 sm:px-5 sm:py-5 bg-muted/30 break-words">
      <ReactMarkdown
        components={{
          h1: ({ children }) => (
            <h3 className="text-lg sm:text-xl font-bold leading-snug mt-1 mb-3 first:mt-0">{children}</h3>
          ),
          h2: ({ children }) => (
            <h4 className="text-base sm:text-lg font-bold leading-snug mt-7 mb-2.5 first:mt-0 text-foreground">
              {children}
            </h4>
          ),
          h3: ({ children }) => (
            <h5 className="text-[15px] sm:text-base font-semibold leading-snug mt-6 mb-2 first:mt-0 text-primary">
              {children}
            </h5>
          ),
          h4: ({ children }) => (
            <h6 className="text-sm sm:text-[15px] font-semibold leading-snug mt-5 mb-2 first:mt-0">{children}</h6>
          ),
          p: ({ children }) => <p className="leading-7 my-3 first:mt-0 last:mb-0">{children}</p>,
          strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
          em: ({ children }) => <em className="italic">{children}</em>,
          ul: ({ children }) => (
            <ul className="my-3 space-y-2 pl-5 list-disc marker:text-primary">{children}</ul>
          ),
          ol: ({ children, start }) => (
            <ol
              className="my-3 space-y-3 [counter-reset:guide-step] [&>li]:relative [&>li]:min-h-6 [&>li]:pl-9 [&>li]:[counter-increment:guide-step] [&>li::before]:absolute [&>li::before]:left-0 [&>li::before]:top-0.5 [&>li::before]:flex [&>li::before]:h-6 [&>li::before]:w-6 [&>li::before]:items-center [&>li::before]:justify-center [&>li::before]:rounded-full [&>li::before]:bg-primary/15 [&>li::before]:text-xs [&>li::before]:font-semibold [&>li::before]:text-primary [&>li::before]:content-[counter(guide-step)]"
              style={{ counterReset: `guide-step ${(start ?? 1) - 1}` }}
            >
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-7 pl-1 [&>p]:my-1 [&>ul]:my-2 [&>ol]:my-2">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="my-4 rounded-r-lg border-l-4 border-primary bg-primary/10 px-4 py-3 text-foreground [&>p]:my-1.5">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-6 border-border" />,
          code: ({ children, className }) => {
            const isBlock = Boolean(className);
            return isBlock ? (
              <code className="font-mono text-[13px] leading-relaxed">{children}</code>
            ) : (
              <code className="rounded-md border border-border/70 bg-background/80 px-1.5 py-0.5 font-mono text-[13px] text-primary break-words">
                {children}
              </code>
            );
          },
          pre: ({ children }) => (
            <pre className="my-4 max-w-full overflow-x-auto rounded-lg border bg-background/80 p-3 text-[13px] leading-relaxed">
              {children}
            </pre>
          ),
          a: ({ href, children }) => {
            if (href?.startsWith('#item:')) {
              const slug = href.slice('#item:'.length);
              return (
                <button
                  type="button"
                  onClick={() => onNavigateItem?.(slug)}
                  className="font-semibold text-primary underline underline-offset-4 hover:opacity-80"
                >
                  {children}
                </button>
              );
            }
            if (!href || !/^https?:\/\//i.test(href)) return <span>{children}</span>;
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary underline underline-offset-4 break-words hover:opacity-80"
              >
                {children}
              </a>
            );
          },
          img: ({ src, alt }) => {
            const url = typeof src === 'string' ? src.trim() : '';
            if (!url || !(/^\/(?!\/)/.test(url) || /^https:\/\//i.test(url))) {
              return alt ? <span className="text-sm text-muted-foreground">{alt}</span> : null;
            }
            return (
              <span className="block my-4">
                <img
                  src={url}
                  alt={alt || ''}
                  loading="lazy"
                  className="w-full h-auto rounded-xl border border-border"
                />
                {alt ? (
                  <span className="block mt-1.5 text-xs text-muted-foreground text-center">{alt}</span>
                ) : null}
              </span>
            );
          },
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
};

/** Kelompok daftar isi dari label langkah; generik untuk semua paket. */
const itemGroupName = (item: PackageItem) => {
  const label = (item.step_label || '').trim();
  const lower = label.toLowerCase();
  if (lower.startsWith('studi kasus')) return 'Studi Kasus';
  if (/^(mulai|persiapan|pengantar|awal)\b/.test(lower)) return 'Mulai';
  if (lower.startsWith('jalur manual')) return 'Jalur Manual';
  if (lower.startsWith('langkah')) return 'Langkah-langkah';
  if (lower.startsWith('bonus template')) return 'Bonus Template';
  if (lower.startsWith('library modul')) return 'Library Modul';
  if (lower.startsWith('bonus')) return lower.includes('ekstensi') ? 'Bonus Ekstensi' : 'Bonus';
  return 'Isi Paket';
};

const TEMPLATES_ITEM_ID = '__package_templates__';

/** Item semu daftar isi untuk bonus template; bukan package_items dan di luar progres. */
const templatesVirtualItem = (packageId: string, count: number): PackageItem => ({
  id: TEMPLATES_ITEM_ID,
  package_id: packageId,
  item_type: 'file',
  ai_skill_id: null,
  title: 'Template & Source Code Siap Pakai',
  description: `${count} template bonus siap diunduh. Bonus ini di luar progres langkah utama, jadi tidak perlu ditandai selesai.`,
  url: null,
  content: null,
  step_label: 'Bonus Template',
  order_index: Number.MAX_SAFE_INTEGER,
  created_at: '',
  updated_at: '',
});

const MODULES_ITEM_ID = '__package_modules__';

/** Item semu daftar isi untuk library modul; bukan package_items dan di luar progres. */
const modulesVirtualItem = (packageId: string, count: number): PackageItem => ({
  id: MODULES_ITEM_ID,
  package_id: packageId,
  item_type: 'text',
  ai_skill_id: null,
  title: 'Library Modul Siap Pasang',
  description: `${count} modul siap pasang. Salin prompt satu modul, atau kumpulkan beberapa modul di keranjang lalu salin gabungannya sekali tempel ke AI agent. Library ini di luar progres langkah utama, jadi tidak perlu ditandai selesai.`,
  url: null,
  content: null,
  step_label: 'Library Modul',
  order_index: Number.MAX_SAFE_INTEGER,
  created_at: '',
  updated_at: '',
});

const WIZARD_ITEM_ID = '__gaspro_wizard__';
const PREVIEW_ITEM_ID = '__gaspro_preview__';
const COMPOSER_ITEM_ID = '__gaspro_composer__';

/** Item semu Brainstorm Wizard (Fase 1); tampil hanya bila paket punya modul. */
const wizardVirtualItem = (packageId: string): PackageItem => ({
  id: WIZARD_ITEM_ID,
  package_id: packageId,
  item_type: 'text',
  ai_skill_id: null,
  title: 'Brainstorm Wizard',
  description: 'Belum tahu modul apa yang dibutuhkan? Jawab 9 pertanyaan pilihan klik, wizard menyusun resep proyeknya (fondasi boilerplate + modul + alasannya), lalu lanjut ke Prompt Composer. Di luar progres langkah utama.',
  url: null,
  content: null,
  step_label: 'Library Modul',
  order_index: Number.MAX_SAFE_INTEGER,
  created_at: '',
  updated_at: '',
});

/** Item semu Preview Mock (Fase 2); tampil hanya bila paket punya modul. */
const previewVirtualItem = (packageId: string): PackageItem => ({
  id: PREVIEW_ITEM_ID,
  package_id: packageId,
  item_type: 'text',
  ai_skill_id: null,
  title: 'Preview Mock',
  description: 'Lihat pratinjau tampilan aplikasi hasil resep/pilihan modulmu (desktop dan HP, 4 gaya visual resmi) sebelum prompt ditempel ke AI. Semua angka dan nama di pratinjau adalah data contoh fiktif. Di luar progres langkah utama.',
  url: null,
  content: null,
  step_label: 'Library Modul',
  order_index: Number.MAX_SAFE_INTEGER,
  created_at: '',
  updated_at: '',
});

/** Item semu Prompt Composer (Fase 1); tampil hanya bila paket punya modul. */
const composerVirtualItem = (packageId: string): PackageItem => ({
  id: COMPOSER_ITEM_ID,
  package_id: packageId,
  item_type: 'text',
  ai_skill_id: null,
  title: 'Prompt Composer',
  description: 'Susun prompt proyekmu: variabel sekali isi, fondasi boilerplate, dan modul pilihanmu. Bila modulnya banyak, prompt otomatis dipecah jadi gelombang berurutan prasyarat (inti dulu, visual terakhir) supaya tidak terpotong saat ditempel ke AI. Di luar progres langkah utama.',
  url: null,
  content: null,
  step_label: 'Library Modul',
  order_index: Number.MAX_SAFE_INTEGER,
  created_at: '',
  updated_at: '',
});

/** Gabung prompt modul-modul keranjang jadi satu teks siap salin, berjudul per modul. */
const mergedCartPrompt = (cartModules: PackageModule[]) => [
  'Pasang modul-modul Library berikut ke aplikasi boilerplate ini satu per satu, urut dari Modul 1. Selesaikan dan laporkan tiap modul sebelum lanjut ke modul berikutnya. Aturan fondasi di tiap modul tidak boleh dilanggar.',
  ...cartModules.map((mod, i) => `\n=== Modul ${i + 1}: ${mod.title} ===\n\n${mod.prompt_content.trim()}`),
].join('\n');

const MemberPackageDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, error } = useMyPackageDetail(id);
  const toggleProgress = useTogglePackageItemProgress(id);
  const { toast } = useToast();
  const [busyItem, setBusyItem] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [tocOpen, setTocOpen] = useState(true);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [templateSearch, setTemplateSearch] = useState('');
  const [templateCategory, setTemplateCategory] = useState('');
  const [detailTemplate, setDetailTemplate] = useState<PackageTemplate | null>(null);
  const [moduleSearch, setModuleSearch] = useState('');
  const [moduleCategory, setModuleCategory] = useState('');
  const [detailModule, setDetailModule] = useState<PackageModule | null>(null);
  const [cartModuleIds, setCartModuleIds] = useState<string[]>([]);
  const [composerVars, setComposerVars] = useState<ComposerVars>(defaultComposerVars);
  const [recipeLabel, setRecipeLabel] = useState<string | null>(null);
  const composerRestoredRef = useRef<string | null>(null);

  // Pilihan modul + variabel Composer/Wizard tersimpan per paket di
  // sessionStorage: pindah item, Berikutnya/Sebelumnya, dan reload
  // tidak mengosongkan resep yang sudah dipilih dari Wizard.
  useEffect(() => {
    if (!id || composerRestoredRef.current === id) return;
    composerRestoredRef.current = id;
    try {
      const raw = window.sessionStorage.getItem(`gaspro-composer:${id}`);
      if (raw) {
        const saved = JSON.parse(raw);
        if (Array.isArray(saved.cartModuleIds)) setCartModuleIds(saved.cartModuleIds);
        if (saved.vars) setComposerVars({ ...defaultComposerVars, ...saved.vars, initialPin: '' });
        if (saved.recipeLabel) setRecipeLabel(saved.recipeLabel);
      }
    } catch { /* abaikan */ }
  }, [id]);

  useEffect(() => {
    if (!id || composerRestoredRef.current !== id) return;
    try {
      window.sessionStorage.setItem(`gaspro-composer:${id}`, JSON.stringify({
        cartModuleIds, vars: { ...composerVars, initialPin: '' }, recipeLabel,
      }));
    } catch { /* abaikan */ }
  }, [id, cartModuleIds, composerVars, recipeLabel]);
  const [selectedVariantByItem, setSelectedVariantByItem] = useState<Record<string, string>>({});
  const initializedPackageRef = useRef<string | null>(null);
  const readingRef = useRef<HTMLDivElement>(null);

  // Status lipat kelompok daftar isi tersimpan per paket di browser ini.
  useEffect(() => {
    if (!id) return;
    try {
      const raw = window.localStorage.getItem(`paket-toc-collapsed:${id}`);
      setCollapsedGroups(raw ? JSON.parse(raw) : {});
    } catch { setCollapsedGroups({}); }
  }, [id]);

  const setGroupCollapsed = (name: string, collapsed: boolean) => {
    setCollapsedGroups((prev) => {
      const next = { ...prev, [name]: collapsed };
      try { window.localStorage.setItem(`paket-toc-collapsed:${id}`, JSON.stringify(next)); } catch { /* abaikan */ }
      return next;
    });
  };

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

  const handleVariantSkill = async (item: PackageItem, variant: PackageSkillVariant, mode: 'download' | 'copy') => {
    if (!variant.content && !variant.skill_id) return;
    setBusyItem(variant.id);
    try {
      const skill = variant.content
        ? { title: `${item.title} — ${variant.ai_label}`, skill_content: variant.content }
        : await fetchPackageVariantSkillContent(variant.id);
      if (!skill.skill_content) {
        toast({ title: 'Isi skill masih kosong', description: 'Hubungi admin untuk melengkapinya.', variant: 'destructive' });
        return;
      }
      if (mode === 'download') {
        downloadMarkdownSkill(skill.title || item.title, skill.skill_content);
        toast({ title: 'Skill diunduh', description: `${item.title} (${variant.ai_label})` });
      } else {
        await copyText(skill.skill_content, `${item.title} (${variant.ai_label})`, variant.id);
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

  const selectItem = (item: PackageItem, updateHash = true) => {
    setSelectedItemId(item.id);
    setGroupCollapsed(itemGroupName(item), false);
    if (updateHash && typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#item:${slugifyPackage(item.title)}`);
    }
    requestAnimationFrame(() => {
      readingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const navigateToItemSlug = (slug: string) => {
    const pool = [...(data?.items || [])];
    if ((data?.templates || []).length > 0 && data?.pkg) {
      pool.push(templatesVirtualItem(data.pkg.id, data.templates.length));
    }
    if ((data?.modules || []).length > 0 && data?.pkg) {
      pool.push(wizardVirtualItem(data.pkg.id), previewVirtualItem(data.pkg.id), composerVirtualItem(data.pkg.id), modulesVirtualItem(data.pkg.id, data.modules.length));
    }
    const target = pool.find(
      (item) => item.id === slug || slugifyPackage(item.title) === slug,
    );
    if (target) selectItem(target);
  };

  // Item awal: tautan internal #item:... bila ada, selain itu item belum
  // selesai pertama (atau item pertama). Hanya sekali per paket agar
  // menandai selesai tidak membuat tampilan melompat.
  useEffect(() => {
    if (!data?.pkg || (!data.items.length && !data.templates.length && !data.modules.length) || initializedPackageRef.current === data.pkg.id) return;
    initializedPackageRef.current = data.pkg.id;
    const hash = window.location.hash;
    const slug = hash.startsWith('#item:') ? decodeURIComponent(hash.slice('#item:'.length)) : '';
    const pool = [
      ...data.items,
      ...(data.templates.length ? [templatesVirtualItem(data.pkg.id, data.templates.length)] : []),
      ...(data.modules.length ? [wizardVirtualItem(data.pkg.id), previewVirtualItem(data.pkg.id), composerVirtualItem(data.pkg.id), modulesVirtualItem(data.pkg.id, data.modules.length)] : []),
    ];
    const fromHash = slug
      ? pool.find((item) => item.id === slug || slugifyPackage(item.title) === slug)
      : undefined;
    if (fromHash) {
      setSelectedItemId(fromHash.id);
      setGroupCollapsed(itemGroupName(fromHash), false);
      return;
    }
    const progressOn = packageShowsProgress(data.pkg) && data.progressAvailable;
    const completed = new Set(data.completedItemIds);
    const first = progressOn
      ? data.items.find((item) => !completed.has(item.id)) || pool[0]
      : pool[0];
    setSelectedItemId(first.id);
    setGroupCollapsed(itemGroupName(first), false);
  }, [data]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      if (!hash.startsWith('#item:')) return;
      navigateToItemSlug(decodeURIComponent(hash.slice('#item:'.length)));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.items]);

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
          <Button asChild variant="outline" className="min-h-[44px]">
            <Link to="/member/packages"><ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke Paket Saya</Link>
          </Button>
        </div>
      </MemberLayout>
    );
  }

  const { pkg, items, license, completedItemIds, progressAvailable, templates, modules, skillVariants } = data;
  // Progres hanya tampil bila admin menyalakannya dan tabel progres sudah ada.
  const showProgress = packageShowsProgress(pkg) && progressAvailable && items.length > 0;
  const completedSet = new Set(completedItemIds);
  const completedCount = items.filter((i) => completedSet.has(i.id)).length;
  const percent = items.length ? Math.round((completedCount / items.length) * 100) : 0;
  const allDone = showProgress && completedCount === items.length;
  const nextItemId = showProgress
    ? items.find((i) => !completedSet.has(i.id))?.id
    : undefined;
  const descriptionLong = (pkg.description?.length || 0) > 180;
  // Bonus template lalu library modul tampil sebagai item terakhir daftar
  // isi, hanya bila ada yang aktif. Paket tanpa keduanya tampil persis
  // seperti sebelumnya. Keduanya di luar progres.
  const displayItems = [
    ...items,
    ...(templates.length ? [templatesVirtualItem(pkg.id, templates.length)] : []),
    ...(modules.length ? [wizardVirtualItem(pkg.id), previewVirtualItem(pkg.id), composerVirtualItem(pkg.id), modulesVirtualItem(pkg.id, modules.length)] : []),
  ];
  const selectedIndex = Math.max(0, displayItems.findIndex((item) => item.id === selectedItemId));
  const selectedItem = displayItems[selectedIndex];
  const itemGroups = displayItems.reduce<Array<{ name: string; entries: Array<{ item: PackageItem; index: number }> }>>(
    (groups, item, index) => {
      const name = itemGroupName(item);
      const existing = groups.find((group) => group.name === name);
      if (existing) existing.entries.push({ item, index });
      else groups.push({ name, entries: [{ item, index }] });
      return groups;
    },
    [],
  );

  const renderTemplates = () => {
    const categories = Array.from(
      new Set(templates.map((t) => t.category).filter(Boolean) as string[]),
    ).sort((a, b) => a.localeCompare(b));
    const query = templateSearch.trim().toLowerCase();
    const visible = templates.filter((tpl) => {
      if (templateCategory && tpl.category !== templateCategory) return false;
      if (!query) return true;
      return [tpl.title, tpl.description || '', tpl.category || '']
        .join(' ').toLowerCase().includes(query);
    });
    const demoCount = templates.filter((tpl) => tpl.preview_url).length;
    return (
      <div className="space-y-3">
        <p className="text-sm border rounded-lg p-3 bg-background/60 leading-relaxed">
          <strong>Galeri Template Hidup:</strong> {demoCount} dari {templates.length} template
          punya demo yang bisa diklik (tombol <strong>Demo Hidup</strong> membuka aplikasi
          contohnya di tab baru). Template tanpa tombol itu demo hidupnya belum tersedia —
          berkasnya tetap bisa diunduh.
        </p>
        {(templates.length > 3 || categories.length > 1) && (
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={templateSearch}
                onChange={(e) => setTemplateSearch(e.target.value)}
                placeholder="Cari template..."
                aria-label="Cari template"
                className="w-full min-h-[44px] rounded-lg border bg-background pl-9 pr-3 text-sm"
              />
            </div>
            {categories.length > 1 && (
              <select
                value={templateCategory}
                onChange={(e) => setTemplateCategory(e.target.value)}
                aria-label="Filter kategori template"
                className="min-h-[44px] rounded-lg border bg-background px-3 text-sm font-medium"
              >
                <option value="">Semua kategori</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            )}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2 items-stretch">
          {visible.map((tpl: PackageTemplate) => (
            <div key={tpl.id} className="border rounded-xl overflow-hidden bg-background/60 flex flex-col h-full">
              <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-muted">
                {tpl.thumbnail_url ? (
                  <img src={tpl.thumbnail_url} alt={tpl.title} loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary/25 via-primary/10 to-accent/20 p-4 text-center">
                    <FolderGit2 className="w-10 h-10 text-primary" />
                    <span className="text-sm font-semibold leading-snug line-clamp-2">{tpl.title}</span>
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-2 p-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {tpl.category && <Badge variant="outline">{tpl.category}</Badge>}
                  {tpl.version && <Badge variant="secondary">{tpl.version}</Badge>}
                </div>
                <h3 className="font-semibold leading-snug line-clamp-2 min-h-[2.5em]">{tpl.title}</h3>
                {tpl.description ? (
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">{tpl.description}</p>
                ) : (
                  <p className="text-sm text-muted-foreground leading-relaxed">Template siap pakai untuk pemilik paket ini.</p>
                )}
                {tpl.description && tpl.description.length > 140 && (
                  <button type="button" onClick={() => setDetailTemplate(tpl)}
                    className="self-start text-sm font-medium text-primary underline underline-offset-2">
                    Lihat detail
                  </button>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  <Button asChild className="min-h-[44px]">
                    <a href={tpl.download_url} target="_blank" rel="noopener noreferrer">
                      <Download className="w-4 h-4 mr-1" /> Unduh
                    </a>
                  </Button>
                  {tpl.preview_url ? (
                    <Button asChild variant="outline" className="min-h-[44px]">
                      <a href={tpl.preview_url} target="_blank" rel="noopener noreferrer">
                        <PlayCircleIcon className="w-4 h-4 mr-1" /> Demo Hidup
                      </a>
                    </Button>
                  ) : (
                    <span className="inline-flex items-center min-h-[44px] text-xs text-muted-foreground">
                      Demo hidup belum tersedia
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        <Dialog open={!!detailTemplate} onOpenChange={(o) => !o && setDetailTemplate(null)}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{detailTemplate?.title}</DialogTitle>
            </DialogHeader>
            {detailTemplate?.thumbnail_url && (
              <img src={detailTemplate.thumbnail_url} alt={detailTemplate.title}
                className="w-full aspect-video object-cover rounded-lg" />
            )}
            <div className="flex flex-wrap gap-1.5">
              {detailTemplate?.category && <Badge variant="outline">{detailTemplate.category}</Badge>}
              {detailTemplate?.version && <Badge variant="secondary">{detailTemplate.version}</Badge>}
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
              {detailTemplate?.description}
            </p>
            <div className="flex flex-wrap gap-2">
              {detailTemplate && (
                <Button asChild className="min-h-[44px]">
                  <a href={detailTemplate.download_url} target="_blank" rel="noopener noreferrer">
                    <Download className="w-4 h-4 mr-1" /> Unduh
                  </a>
                </Button>
              )}
              {detailTemplate?.preview_url ? (
                <Button asChild variant="outline" className="min-h-[44px]">
                  <a href={detailTemplate.preview_url} target="_blank" rel="noopener noreferrer">
                    <PlayCircleIcon className="w-4 h-4 mr-1" /> Demo Hidup
                  </a>
                </Button>
              ) : detailTemplate ? (
                <span className="inline-flex items-center min-h-[44px] text-xs text-muted-foreground">
                  Demo hidup belum tersedia
                </span>
              ) : null}
            </div>
          </DialogContent>
        </Dialog>
        {visible.length === 0 && (
          <p className="text-sm text-muted-foreground border rounded-lg p-4">
            Tidak ada template yang cocok dengan pencarian/kategori itu.
          </p>
        )}
      </div>
    );
  };

  const toggleCartModule = (mod: PackageModule) => {
    setCartModuleIds((prev) => {
      const inCart = prev.includes(mod.id);
      toast({
        title: inCart ? 'Dihapus dari keranjang' : 'Masuk keranjang modul',
        description: mod.title,
      });
      return inCart ? prev.filter((id) => id !== mod.id) : [...prev, mod.id];
    });
  };

  const renderModules = () => {
    const categories = Array.from(
      new Set(modules.map((m) => m.category).filter(Boolean) as string[]),
    ).sort((a, b) => a.localeCompare(b));
    const query = moduleSearch.trim().toLowerCase();
    const visible = modules.filter((mod) => {
      if (moduleCategory && mod.category !== moduleCategory) return false;
      if (!query) return true;
      return [mod.title, mod.description || '', mod.category || '']
        .join(' ').toLowerCase().includes(query);
    });
    const cartModules = cartModuleIds
      .map((id) => modules.find((m) => m.id === id))
      .filter(Boolean) as PackageModule[];
    const merged = mergedCartPrompt(cartModules);
    return (
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={moduleSearch}
              onChange={(e) => setModuleSearch(e.target.value)}
              placeholder="Cari modul..."
              aria-label="Cari modul"
              className="w-full min-h-[44px] rounded-lg border bg-background pl-9 pr-3 text-sm"
            />
          </div>
          {categories.length > 0 && (
            <select
              value={moduleCategory}
              onChange={(e) => setModuleCategory(e.target.value)}
              aria-label="Filter kategori modul"
              className="min-h-[44px] rounded-lg border bg-background px-3 text-sm font-medium"
            >
              <option value="">Semua kategori</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          )}
        </div>

        {cartModules.length > 0 && (
          <div className="border border-primary/50 bg-primary/5 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-primary" />
                Keranjang Modul ({cartModules.length})
              </h3>
              <Button
                variant="ghost" size="sm" className="ml-auto min-h-[40px]"
                onClick={() => setCartModuleIds([])}
              >
                <Trash2 className="w-4 h-4 mr-1" /> Kosongkan
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {cartModules.map((mod, i) => (
                <span
                  key={mod.id}
                  className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-xs font-medium"
                >
                  {i + 1}. {mod.title}
                  <button
                    type="button"
                    aria-label={`Hapus ${mod.title} dari keranjang`}
                    onClick={() => toggleCartModule(mod)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              Prompt {cartModules.length} modul ini sudah digabung jadi satu teks.
              Salin, lalu tempel sekali ke AI agent di folder boilerplate-mu.
            </p>
            <textarea
              readOnly
              value={merged}
              aria-label="Prompt gabungan keranjang modul"
              rows={8}
              className="w-full rounded-lg border bg-background p-3 font-mono text-xs leading-relaxed"
              onFocus={(e) => e.target.select()}
            />
            <Button
              className="min-h-[44px]"
              onClick={() => copyText(merged, `Prompt gabungan ${cartModules.length} modul`, 'module-cart')}
            >
              {copied === 'module-cart'
                ? <Check className="w-4 h-4 mr-1" />
                : <Copy className="w-4 h-4 mr-1" />}
              Salin Semua Prompt ({cartModules.length} Modul)
            </Button>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 items-stretch">
          {visible.map((mod: PackageModule) => {
            const inCart = cartModuleIds.includes(mod.id);
            return (
              <div key={mod.id} className="border rounded-xl overflow-hidden bg-background/60 flex flex-col h-full">
                <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-muted">
                  {mod.thumbnail_url ? (
                    <img src={mod.thumbnail_url} alt={mod.title} loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary/25 via-primary/10 to-accent/20 p-4 text-center">
                      <Blocks className="w-10 h-10 text-primary" />
                      <span className="text-sm font-semibold leading-snug line-clamp-2">{mod.title}</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {mod.category && <Badge variant="outline">{mod.category}</Badge>}
                    {inCart && (
                      <Badge className="bg-primary/15 text-primary border border-primary/40">
                        Di Keranjang
                      </Badge>
                    )}
                  </div>
                  <h3 className="font-semibold leading-snug line-clamp-2 min-h-[2.5em]">{mod.title}</h3>
                  {mod.description ? (
                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">{mod.description}</p>
                  ) : (
                    <p className="text-sm text-muted-foreground leading-relaxed">Modul siap pasang untuk pemilik paket ini.</p>
                  )}
                  <button type="button" onClick={() => setDetailModule(mod)}
                    className="self-start text-sm font-medium text-primary underline underline-offset-2 min-h-[32px]">
                    Lihat detail
                  </button>
                  <div className="mt-auto flex flex-wrap gap-2 pt-2">
                    <Button
                      className="min-h-[44px]"
                      onClick={() => copyText(mod.prompt_content, `Prompt modul: ${mod.title}`, `module-${mod.id}`)}
                    >
                      {copied === `module-${mod.id}`
                        ? <Check className="w-4 h-4 mr-1" />
                        : <Copy className="w-4 h-4 mr-1" />}
                      Salin Prompt
                    </Button>
                    <Button
                      variant={inCart ? 'secondary' : 'outline'}
                      className="min-h-[44px]"
                      aria-pressed={inCart}
                      onClick={() => toggleCartModule(mod)}
                    >
                      {inCart
                        ? <Check className="w-4 h-4 mr-1" />
                        : <Plus className="w-4 h-4 mr-1" />}
                      {inCart ? 'Di Keranjang' : 'Keranjang'}
                    </Button>
                    {mod.preview_url && (
                      <Button asChild variant="outline" className="min-h-[44px]">
                        <a href={mod.preview_url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="w-4 h-4 mr-1" /> Preview
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {visible.length === 0 && (
          <p className="text-sm text-muted-foreground border rounded-lg p-4">
            Tidak ada modul yang cocok dengan pencarian/kategori itu.
          </p>
        )}

        <Dialog open={!!detailModule} onOpenChange={(o) => !o && setDetailModule(null)}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{detailModule?.title}</DialogTitle>
            </DialogHeader>
            {detailModule?.thumbnail_url && (
              <img src={detailModule.thumbnail_url} alt={detailModule.title}
                className="w-full aspect-video object-cover rounded-lg" />
            )}
            <div className="flex flex-wrap gap-1.5">
              {detailModule?.category && <Badge variant="outline">{detailModule.category}</Badge>}
            </div>
            {detailModule?.description && (
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                {detailModule.description}
              </p>
            )}
            {detailModule && (
              <>
                <div className="space-y-1.5">
                  <p className="text-sm font-medium">Prompt Modul</p>
                  <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-relaxed">
                    {detailModule.prompt_content}
                  </pre>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    className="min-h-[44px]"
                    onClick={() => copyText(detailModule.prompt_content, `Prompt modul: ${detailModule.title}`, `module-detail-${detailModule.id}`)}
                  >
                    {copied === `module-detail-${detailModule.id}`
                      ? <Check className="w-4 h-4 mr-1" />
                      : <Copy className="w-4 h-4 mr-1" />}
                    Salin Prompt
                  </Button>
                  <Button
                    variant={cartModuleIds.includes(detailModule.id) ? 'secondary' : 'outline'}
                    className="min-h-[44px]"
                    aria-pressed={cartModuleIds.includes(detailModule.id)}
                    onClick={() => toggleCartModule(detailModule)}
                  >
                    {cartModuleIds.includes(detailModule.id)
                      ? <Check className="w-4 h-4 mr-1" />
                      : <Plus className="w-4 h-4 mr-1" />}
                    {cartModuleIds.includes(detailModule.id) ? 'Di Keranjang' : 'Tambah ke Keranjang'}
                  </Button>
                  {detailModule.preview_url && (
                    <Button asChild variant="outline" className="min-h-[44px]">
                      <a href={detailModule.preview_url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="w-4 h-4 mr-1" /> Preview
                      </a>
                    </Button>
                  )}
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    );
  };

  const renderItem = (item: PackageItem) => {
    const Icon = itemIcon(item.item_type);
    const busy = busyItem === item.id;
    const done = showProgress && completedSet.has(item.id);
    const isNext = showProgress && item.id === nextItemId;
    const isLicense = item.item_type === 'license';
    const isTemplates = item.id === TEMPLATES_ITEM_ID;
    const isModules = item.id === MODULES_ITEM_ID;
    const isWizard = item.id === WIZARD_ITEM_ID;
    const isPreview = item.id === PREVIEW_ITEM_ID;
    const isComposer = item.id === COMPOSER_ITEM_ID;
    const isVirtualTool = isTemplates || isModules || isWizard || isPreview || isComposer;
    const videoId = !isVirtualTool ? youtubeVideoId(item.youtube_url) : null;
    const variants = item.item_type === 'ai_skill'
      ? skillVariants.filter((v) => v.item_id === item.id)
      : [];
    const selectedVariant =
      variants.find((v) => v.id === selectedVariantByItem[item.id]) || variants[0];
    return (
        <div
          className={`border rounded-xl p-4 bg-card scroll-mt-20 ${
            isLicense
              ? 'border-primary/50 bg-primary/5'
              : done
                ? 'border-emerald-500/40 bg-emerald-500/5'
                : isNext
                  ? 'ring-1 ring-primary/60 border-primary/40'
                  : ''
          }`}
        >
          <div className="flex items-start gap-3">
            <div className={`rounded-lg p-2 shrink-0 ${
              done ? 'bg-emerald-500/15' : isLicense ? 'bg-primary/15' : 'bg-primary/10'
            }`}>
              {done
                ? <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                : isTemplates
                  ? <FolderGit2 className="w-5 h-5 text-primary" />
                  : isModules
                    ? <Blocks className="w-5 h-5 text-primary" />
                    : isWizard
                      ? <Sparkles className="w-5 h-5 text-primary" />
                      : isPreview
                        ? <Eye className="w-5 h-5 text-primary" />
                      : isComposer
                        ? <Layers className="w-5 h-5 text-primary" />
                    : <Icon className="w-5 h-5 text-primary" />}
            </div>
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {item.step_label && <Badge>{item.step_label}</Badge>}
                <Badge variant="outline">{isTemplates ? 'Bonus' : isPreview ? 'Fase 2' : isWizard || isComposer ? 'Fase 1' : isModules ? 'Library' : itemTypeLabel(item.item_type)}</Badge>
                {isNext && <Badge variant="secondary">Berikutnya</Badge>}
                {done && (
                  <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40">
                    Selesai
                  </Badge>
                )}
              </div>
              <h2 className={`font-semibold leading-snug ${done ? 'text-muted-foreground' : ''}`}>
                {item.title}
              </h2>
              {item.description && (
                <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
              )}

              {videoId && (
                <div className="space-y-2">
                  <div className="relative w-full overflow-hidden rounded-xl border bg-black aspect-video">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${videoId}`}
                      title={`Video: ${item.title}`}
                      className="absolute inset-0 h-full w-full"
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                  </div>
                  <Button asChild variant="outline" size="sm" className="min-h-[40px]">
                    <a href={item.youtube_url!} target="_blank" rel="noopener noreferrer">
                      <PlayCircle className="w-4 h-4 mr-1" /> Buka di YouTube
                    </a>
                  </Button>
                </div>
              )}

              {variants.length > 0 && selectedVariant && (
                <div className="space-y-3 border rounded-xl p-3 bg-background/60">
                  <p className="text-sm font-medium">Pilih versi Skill sesuai AI favoritmu</p>
                  <div className="flex flex-wrap gap-2" role="tablist" aria-label="Varian Skill per AI">
                    {variants.map((variant) => (
                      <button
                        key={variant.id}
                        role="tab"
                        aria-selected={variant.id === selectedVariant.id}
                        onClick={() =>
                          setSelectedVariantByItem((prev) => ({ ...prev, [item.id]: variant.id }))}
                        className={`min-h-[40px] rounded-full border px-4 text-sm font-semibold transition-colors ${
                          variant.id === selectedVariant.id
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'hover:border-primary/60'
                        }`}
                      >
                        {variant.ai_label}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {(selectedVariant.content || selectedVariant.skill_id) && (
                      <>
                        <Button
                          className="min-h-[44px]"
                          disabled={busyItem === selectedVariant.id}
                          onClick={() => handleVariantSkill(item, selectedVariant, 'download')}
                        >
                          {busyItem === selectedVariant.id
                            ? <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                            : <Download className="w-4 h-4 mr-1" />}
                          Unduh .md ({selectedVariant.ai_label})
                        </Button>
                        <Button
                          variant="outline"
                          className="min-h-[44px]"
                          disabled={busyItem === selectedVariant.id}
                          onClick={() => handleVariantSkill(item, selectedVariant, 'copy')}
                        >
                          {copied === selectedVariant.id
                            ? <Check className="w-4 h-4 mr-1" />
                            : <Copy className="w-4 h-4 mr-1" />}
                          Salin Isi Skill
                        </Button>
                      </>
                    )}
                    {selectedVariant.download_url && (
                      <Button asChild variant="outline" className="min-h-[44px]">
                        <a href={selectedVariant.download_url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="w-4 h-4 mr-1" /> Unduh File Tambahan
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              )}

              {item.item_type === 'text' && item.content && (
                <GuideText content={item.content} onNavigateItem={navigateToItemSlug} />
              )}

              {isTemplates && renderTemplates()}

              {isModules && renderModules()}

              {isWizard && (
                <GasproWizard
                  modules={modules}
                  cartModuleIds={cartModuleIds}
                  setCartModuleIds={setCartModuleIds}
                  vars={composerVars}
                  setVars={setComposerVars}
                  recipeLabel={recipeLabel}
                  setRecipeLabel={setRecipeLabel}
                  copyText={copyText}
                  copied={copied}
                  onGoComposer={() => selectItem(composerVirtualItem(pkg.id))}
                  onGoPreview={() => selectItem(previewVirtualItem(pkg.id))}
                  onGoTemplates={templates.length ? () => selectItem(templatesVirtualItem(pkg.id, templates.length)) : undefined}
                />
              )}

              {isPreview && (
                <GasproPreviewMock
                  modules={modules}
                  cartModuleIds={cartModuleIds}
                  vars={composerVars}
                  setVars={setComposerVars}
                  recipeLabel={recipeLabel}
                  onGoComposer={() => selectItem(composerVirtualItem(pkg.id))}
                  onGoWizard={() => selectItem(wizardVirtualItem(pkg.id))}
                />
              )}

              {isComposer && (
                <GasproComposer
                  modules={modules}
                  cartModuleIds={cartModuleIds}
                  setCartModuleIds={setCartModuleIds}
                  vars={composerVars}
                  setVars={setComposerVars}
                  recipeLabel={recipeLabel}
                  setRecipeLabel={setRecipeLabel}
                  copyText={copyText}
                  copied={copied}
                  onGoPreview={() => selectItem(previewVirtualItem(pkg.id))}
                />
              )}

              {isLicense && (
                license ? (
                  <div className="space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <code className="border rounded-lg px-3 py-2.5 font-mono text-base font-semibold bg-background break-all">
                        {license.license_key}
                      </code>
                      <Button
                        className="min-h-[44px] shrink-0"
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
                    {item.content && <GuideText content={item.content} onNavigateItem={navigateToItemSlug} />}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Kunci lisensimu belum terbit. Hubungi admin ya.
                  </p>
                )
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {item.item_type === 'ai_skill' && variants.length === 0 && (item.ai_skill_id || item.content) && (
                  <>
                    <Button className="min-h-[44px]" disabled={busy} onClick={() => handleSkill(item, 'download')}>
                      {busy
                        ? <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                        : <Download className="w-4 h-4 mr-1" />}
                      Unduh .md
                    </Button>
                    <Button variant="outline" className="min-h-[44px]" disabled={busy} onClick={() => handleSkill(item, 'copy')}>
                      {copied === item.id
                        ? <Check className="w-4 h-4 mr-1" />
                        : <Copy className="w-4 h-4 mr-1" />}
                      Salin Isi Skill
                    </Button>
                  </>
                )}
                {(item.item_type === 'file' || item.item_type === 'link' || item.item_type === 'video'
                  || item.item_type === 'text'
                  || (item.item_type === 'ai_skill' && variants.length === 0)) && item.url && (
                  <Button
                    asChild
                    variant={item.item_type === 'ai_skill' || item.item_type === 'text' ? 'outline' : 'default'}
                    className="min-h-[44px]"
                  >
                    <a href={item.url} target="_blank" rel="noopener noreferrer">
                      {item.item_type === 'video'
                        ? <PlayCircle className="w-4 h-4 mr-1" />
                        : item.item_type === 'file'
                          ? <FileDown className="w-4 h-4 mr-1" />
                          : <ExternalLink className="w-4 h-4 mr-1" />}
                      {item.item_type === 'video' ? 'Tonton Video'
                        : item.item_type === 'link' ? 'Buka Tautan'
                          : item.item_type === 'ai_skill' || item.item_type === 'text' ? 'Unduh File Tambahan' : 'Unduh File'}
                    </a>
                  </Button>
                )}
                {item.item_type === 'text' && item.content && (
                  <Button
                    variant="outline"
                    className="min-h-[44px]"
                    onClick={() => copyText(item.content!, item.title, item.id)}
                  >
                    {copied === item.id
                      ? <Check className="w-4 h-4 mr-1" />
                      : <Copy className="w-4 h-4 mr-1" />}
                    Salin Panduan
                  </Button>
                )}

                {showProgress && !isVirtualTool && (
                  <Button
                    variant={done ? 'secondary' : 'outline'}
                    className={`min-h-[44px] sm:ml-auto ${
                      done
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25'
                        : ''
                    }`}
                    disabled={toggleProgress.isPending}
                    onClick={() => toggleProgress.mutate({ itemId: item.id, completed: !done })}
                  >
                    {done
                      ? <CheckCircle2 className="w-4 h-4 mr-1" />
                      : <Circle className="w-4 h-4 mr-1" />}
                    {done ? 'Selesai' : 'Tandai selesai'}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

    );
  };

  return (
    <MemberLayout>
      <div className="space-y-4">
        <div>
          <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2 min-h-[40px]">
            <Link to="/member/packages"><ArrowLeft className="w-4 h-4 mr-1" /> Paket Saya</Link>
          </Button>

          {/* Header ringkas + progres */}
          <div className="border rounded-xl bg-card p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row gap-4">
              {pkg.image_url && (
                <img
                  src={pkg.image_url}
                  alt={pkg.title}
                  className="w-full sm:w-44 h-32 sm:h-28 object-cover rounded-lg border shrink-0"
                />
              )}
              <div className="flex-1 min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold leading-snug">{pkg.title}</h1>
                {showProgress ? (
                  <div className="mt-3 space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">
                        {allDone
                          ? 'Semua isi paket selesai'
                          : `${completedCount} dari ${items.length} selesai`}
                      </span>
                      <span className="text-muted-foreground">{percent}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    {!allDone && (
                      <p className="text-xs text-muted-foreground">
                        Ikuti isinya berurutan, lalu tandai selesai tiap langkahnya.
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground mt-2">
                    {items.length} isi paket. Buka atau unduh yang kamu butuhkan.
                  </p>
                )}

                {pkg.description && (
                  <div className="mt-3">
                    {descriptionLong ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setAboutOpen((v) => !v)}
                          className="flex items-center gap-1 text-sm font-medium text-primary min-h-[40px]"
                          aria-expanded={aboutOpen}
                        >
                          Tentang paket ini
                          <ChevronDown className={`w-4 h-4 transition-transform ${aboutOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {aboutOpen && (
                          <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                            {pkg.description}
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="text-sm text-muted-foreground leading-relaxed">{pkg.description}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {allDone && (
          <div className="border border-emerald-500/40 bg-emerald-500/10 rounded-xl p-4 flex items-start gap-3">
            <PartyPopper className="w-6 h-6 text-emerald-500 shrink-0" />
            <div>
              <p className="font-semibold">Mantap, paket ini tuntas.</p>
              <p className="text-sm text-muted-foreground">
                Semua isi paket sudah kamu selesaikan. Isinya tetap bisa dibuka dan
                diunduh lagi kapan pun kamu butuh.
              </p>
            </div>
          </div>
        )}

        {displayItems.length === 0 && (
          <div className="border rounded-xl p-6 text-sm text-muted-foreground">
            Isi paket ini sedang disiapkan admin. Cek lagi nanti ya.
          </div>
        )}

        {displayItems.length > 0 && selectedItem && (
          <div className={`grid gap-4 items-start ${tocOpen ? 'lg:grid-cols-[300px_minmax(0,1fr)]' : ''}`}>
            {/* Daftar isi paket (desktop): kartu di dalam konten, bukan sidebar kedua */}
            {tocOpen ? (
              <aside className="hidden lg:block sticky top-[72px] border rounded-xl bg-card p-3 max-h-[calc(100vh-96px)] overflow-y-auto">
                <div className="flex items-center justify-between gap-2 px-1 pb-2">
                  <p className="text-sm font-semibold flex items-center gap-1.5">
                    <List className="w-4 h-4 text-primary" /> Isi Paket
                  </p>
                  <button
                    type="button"
                    onClick={() => setTocOpen(false)}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground min-h-[36px] px-1"
                    aria-label="Lipat daftar isi"
                  >
                    <PanelLeftClose className="w-4 h-4" /> Lipat
                  </button>
                </div>
                <nav className="space-y-4" aria-label="Daftar isi paket">
                  {itemGroups.map((group) => {
                    const groupOpen = !collapsedGroups[group.name];
                    const groupPanelId = `toc-group-${slugifyPackage(group.name)}`;
                    return (
                    <div key={group.name}>
                      <button
                        type="button"
                        onClick={() => setGroupCollapsed(group.name, groupOpen)}
                        aria-expanded={groupOpen}
                        aria-controls={groupPanelId}
                        className="w-full flex items-center justify-between gap-2 px-2 py-1.5 min-h-[36px] rounded-md text-[11px] font-semibold uppercase tracking-wide text-muted-foreground hover:text-foreground hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span>{group.name}</span>
                        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${groupOpen ? '' : '-rotate-90'}`} aria-hidden="true" />
                      </button>
                      {groupOpen && (
                      <div id={groupPanelId} className="space-y-1">
                        {group.entries.map(({ item, index }) => {
                          const Icon = itemIcon(item.item_type);
                          const done = showProgress && completedSet.has(item.id);
                          const active = item.id === selectedItem.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => selectItem(item)}
                              aria-current={active ? 'true' : undefined}
                              className={`w-full flex items-start gap-2 rounded-lg px-2.5 py-2 text-left text-sm leading-snug transition-colors min-h-[44px] ${
                                active
                                  ? 'bg-primary text-primary-foreground font-medium'
                                  : done
                                    ? 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                                    : 'hover:bg-muted/60'
                              }`}
                            >
                              {item.id === TEMPLATES_ITEM_ID ? (
                                <FolderGit2 className="w-4 h-4 mt-0.5 shrink-0 opacity-90" />
                              ) : item.id === MODULES_ITEM_ID ? (
                                <Blocks className="w-4 h-4 mt-0.5 shrink-0 opacity-90" />
                              ) : item.id === WIZARD_ITEM_ID ? (
                                <Sparkles className="w-4 h-4 mt-0.5 shrink-0 opacity-90" />
                              ) : item.id === PREVIEW_ITEM_ID ? (
                                <Eye className="w-4 h-4 mt-0.5 shrink-0 opacity-90" />
                              ) : item.id === COMPOSER_ITEM_ID ? (
                                <Layers className="w-4 h-4 mt-0.5 shrink-0 opacity-90" />
                              ) : showProgress ? (
                                done
                                  ? <CheckCircle2 className={`w-4 h-4 mt-0.5 shrink-0 ${active ? '' : 'text-emerald-500'}`} />
                                  : <Circle className="w-4 h-4 mt-0.5 shrink-0 opacity-70" />
                              ) : (
                                <Icon className="w-4 h-4 mt-0.5 shrink-0 opacity-80" />
                              )}
                              <span className="min-w-0">
                                <span className="block">{item.title}</span>
                                {item.step_label && (
                                  <span className={`block text-[11px] mt-0.5 ${active ? 'opacity-80' : 'text-muted-foreground'}`}>
                                    {chipLabel(item, index)}
                                  </span>
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      )}
                    </div>
                    );
                  })}
                </nav>
              </aside>
            ) : (
              <div className="hidden lg:block">
                <Button variant="outline" size="sm" className="min-h-[40px]" onClick={() => setTocOpen(true)}>
                  <PanelLeftOpen className="w-4 h-4 mr-1" /> Daftar Isi
                </Button>
              </div>
            )}

            <div ref={readingRef} className="min-w-0 scroll-mt-20 space-y-3">
              {/* Pemilih item (mobile) */}
              <div className="lg:hidden">
                <label htmlFor="package-item-picker" className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Isi paket — {selectedIndex + 1} dari {displayItems.length}
                </label>
                <select
                  id="package-item-picker"
                  value={selectedItem.id}
                  onChange={(event) => {
                    const target = displayItems.find((item) => item.id === event.target.value);
                    if (target) selectItem(target);
                  }}
                  className="w-full min-h-[48px] rounded-lg border bg-card px-3 text-sm font-medium"
                >
                  {itemGroups.map((group) => (
                    <optgroup key={group.name} label={group.name}>
                      {group.entries.map(({ item }) => (
                        <option key={item.id} value={item.id}>
                          {showProgress && completedSet.has(item.id) ? '✓ ' : ''}{item.title}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              {renderItem(selectedItem)}

              {/* Navigasi sebelum / selesai / berikutnya */}
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  className="min-h-[44px]"
                  disabled={selectedIndex === 0}
                  onClick={() => selectItem(displayItems[selectedIndex - 1])}
                >
                  <ChevronLeft className="w-4 h-4 mr-1" /> Sebelumnya
                </Button>
                {showProgress && selectedItem.id !== TEMPLATES_ITEM_ID && selectedItem.id !== MODULES_ITEM_ID && selectedItem.id !== WIZARD_ITEM_ID && selectedItem.id !== COMPOSER_ITEM_ID && (
                  <Button
                    variant={completedSet.has(selectedItem.id) ? 'secondary' : 'outline'}
                    className={`min-h-[44px] ${
                      completedSet.has(selectedItem.id)
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25'
                        : ''
                    }`}
                    disabled={toggleProgress.isPending}
                    onClick={() => toggleProgress.mutate({
                      itemId: selectedItem.id,
                      completed: !completedSet.has(selectedItem.id),
                    })}
                  >
                    {completedSet.has(selectedItem.id)
                      ? <CheckCircle2 className="w-4 h-4 mr-1" />
                      : <Circle className="w-4 h-4 mr-1" />}
                    {completedSet.has(selectedItem.id) ? 'Selesai' : 'Tandai Selesai'}
                  </Button>
                )}
                <Button
                  className="min-h-[44px] ml-auto"
                  disabled={selectedIndex >= displayItems.length - 1}
                  onClick={() => selectItem(displayItems[selectedIndex + 1])}
                >
                  Berikutnya <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {pkg.has_license && license && !items.some((i) => i.item_type === 'license') && (
          <div className="border border-primary/50 bg-primary/5 rounded-xl p-4 space-y-2">
            <h2 className="font-semibold flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-primary" /> Kunci Lisensi Kamu
            </h2>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <code className="border rounded-lg px-3 py-2.5 font-mono text-base font-semibold bg-background break-all">
                {license.license_key}
              </code>
              <Button className="min-h-[44px] shrink-0" onClick={() => copyText(license.license_key, 'Kunci lisensi', 'license-fallback')}>
                {copied === 'license-fallback'
                  ? <Check className="w-4 h-4 mr-1" />
                  : <Copy className="w-4 h-4 mr-1" />}
                Salin Kunci
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Status: {license.status === 'active' ? 'Aktif' : 'Dicabut'} ·
              Maksimal {license.max_devices} perangkat. Jangan bagikan kunci ini ke orang lain.
            </p>
          </div>
        )}
      </div>
    </MemberLayout>
  );
};

export default MemberPackageDetail;
