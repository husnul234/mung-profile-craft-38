import React, { useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { MemberLayout } from '@/components/member/MemberLayout';
import {
  useMyPackageDetail, useTogglePackageItemProgress, fetchPackageSkillContent,
  packageShowsProgress, type PackageItem,
} from '@/hooks/usePackages';
import { downloadMarkdownSkill } from '@/lib/markdownDownload';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
  ArrowLeft, Bot, Download, Copy, ExternalLink, FileDown, Link2,
  PlayCircle, FileText, KeyRound, Lock, Loader2, Check, CheckCircle2,
  Circle, ChevronDown, PartyPopper,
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
const GuideText = ({ content }: { content: string }) => {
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
            <blockquote className="my-4 border-l-4 border-primary/60 bg-primary/5 px-4 py-2 text-muted-foreground [&>p]:my-1">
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
          img: ({ alt }) => (alt ? <span className="text-sm text-muted-foreground">{alt}</span> : null),
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
};

const MemberPackageDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, error } = useMyPackageDetail(id);
  const toggleProgress = useTogglePackageItemProgress(id);
  const { toast } = useToast();
  const [busyItem, setBusyItem] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const itemRefs = useRef<Map<string, HTMLDivElement>>(new Map());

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

  const scrollToItem = (itemId: string) => {
    itemRefs.current.get(itemId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
          <Button asChild variant="outline" className="min-h-[44px]">
            <Link to="/member/packages"><ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke Paket Saya</Link>
          </Button>
        </div>
      </MemberLayout>
    );
  }

  const { pkg, items, license, completedItemIds, progressAvailable } = data;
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

        {items.length === 0 && (
          <div className="border rounded-xl p-6 text-sm text-muted-foreground">
            Isi paket ini sedang disiapkan admin. Cek lagi nanti ya.
          </div>
        )}

        {/* Navigasi isi paket (sticky, bisa digeser di HP) */}
        {items.length > 1 && (
          <div className="sticky top-14 z-30 -mx-1 px-1 py-2 bg-background/95 backdrop-blur">
            <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {items.map((item, index) => {
                const done = showProgress && completedSet.has(item.id);
                const isNext = showProgress && item.id === nextItemId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToItem(item.id)}
                    className={`shrink-0 flex items-center gap-1.5 rounded-full border px-3 min-h-[40px] text-sm whitespace-nowrap transition-colors ${
                      done
                        ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : isNext
                          ? 'border-primary bg-primary/10 text-primary font-medium'
                          : 'border-border bg-card text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {showProgress && (done
                      ? <CheckCircle2 className="w-4 h-4 shrink-0" />
                      : <Circle className="w-4 h-4 shrink-0" />)}
                    {chipLabel(item, index)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-3">
          {items.map((item) => {
            const Icon = itemIcon(item.item_type);
            const busy = busyItem === item.id;
            const done = showProgress && completedSet.has(item.id);
            const isNext = showProgress && item.id === nextItemId;
            const isLicense = item.item_type === 'license';
            return (
              <div
                key={item.id}
                ref={(el) => {
                  if (el) itemRefs.current.set(item.id, el);
                  else itemRefs.current.delete(item.id);
                }}
                className={`border rounded-xl p-4 bg-card scroll-mt-36 ${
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
                      : <Icon className="w-5 h-5 text-primary" />}
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.step_label && <Badge>{item.step_label}</Badge>}
                      <Badge variant="outline">{itemTypeLabel(item.item_type)}</Badge>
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

                    {item.item_type === 'text' && item.content && (
                      <GuideText content={item.content} />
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
                          {item.content && <GuideText content={item.content} />}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          Kunci lisensimu belum terbit. Hubungi admin ya.
                        </p>
                      )
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {item.item_type === 'ai_skill' && (item.ai_skill_id || item.content) && (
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
                        || item.item_type === 'ai_skill') && item.url && (
                        <Button
                          asChild
                          variant={item.item_type === 'ai_skill' ? 'outline' : 'default'}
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
                                : item.item_type === 'ai_skill' ? 'Unduh File Tambahan' : 'Unduh File'}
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

                      {showProgress && (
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
          })}
        </div>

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
