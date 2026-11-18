import React, { useEffect, useState, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Lock,
  Unlock,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Gift,
  Sparkles,
  Youtube,
  Instagram,
  MessageCircle,
  Globe,
} from 'lucide-react';
import {
  SocialLockerChannel,
  SocialLockerPlatform,
  SocialLockerSettings,
  markSocialLockerUnlocked,
} from '@/hooks/useSocialLocker';

/** Custom TikTok SVG icon (clean brand glyph) */
function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

function getPlatformMeta(platform: SocialLockerPlatform) {
  switch (platform) {
    case 'tiktok':
      return {
        icon: TikTokIcon,
        bgClass: 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900',
        btnClass:
          'bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-900',
      };
    case 'youtube':
      return {
        icon: Youtube,
        bgClass: 'bg-red-600 text-white',
        btnClass: 'bg-red-600 hover:bg-red-700 text-white',
      };
    case 'instagram':
      return {
        icon: Instagram,
        bgClass: 'bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white',
        btnClass:
          'bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white',
      };
    case 'whatsapp':
      return {
        icon: MessageCircle,
        bgClass: 'bg-emerald-600 text-white',
        btnClass: 'bg-emerald-600 hover:bg-emerald-700 text-white',
      };
    default:
      return {
        icon: Globe,
        bgClass: 'bg-primary text-primary-foreground',
        btnClass: 'bg-primary hover:bg-primary/90 text-primary-foreground',
      };
  }
}

interface FollowToUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SocialLockerSettings;
  targetUrl?: string;
  itemTitle?: string;
  onUnlocked?: () => void;
  isPreview?: boolean;
}

type ChannelState = 'idle' | 'verifying' | 'done';

export function FollowToUnlockModal({
  isOpen,
  onClose,
  settings,
  targetUrl,
  itemTitle,
  onUnlocked,
  isPreview = false,
}: FollowToUnlockModalProps) {
  const activeChannels = settings.channels.filter((c) => c.enabled && c.url.trim());
  const delaySec = Math.max(1, settings.verify_delay_seconds || 5);

  const [states, setStates] = useState<Record<string, ChannelState>>({});
  const [countdowns, setCountdowns] = useState<Record<string, number>>({});
  const startedAtRef = useRef<Record<string, number>>({});

  // Reset modal state every time it opens for a new target
  useEffect(() => {
    if (isOpen) {
      setStates({});
      setCountdowns({});
      startedAtRef.current = {};
    }
  }, [isOpen, targetUrl]);

  // Wall-clock based ticker so background tab throttling on mobile never stalls verification
  useEffect(() => {
    if (!isOpen) return;

    const tick = () => {
      const now = Date.now();
      const started = startedAtRef.current;
      const verifyingIds = Object.keys(started);
      if (verifyingIds.length === 0) return;

      let anyUpdated = false;
      const nextStates: Record<string, ChannelState> = {};
      const nextCountdowns: Record<string, number> = {};

      for (const id of verifyingIds) {
        const elapsedSec = (now - started[id]) / 1000;
        const remaining = Math.ceil(delaySec - elapsedSec);
        if (remaining <= 0) {
          nextStates[id] = 'done';
          nextCountdowns[id] = 0;
          delete started[id];
          anyUpdated = true;
        } else {
          nextCountdowns[id] = remaining;
          anyUpdated = true;
        }
      }

      if (anyUpdated) {
        if (Object.keys(nextStates).length > 0) {
          setStates((prev) => ({ ...prev, ...nextStates }));
        }
        setCountdowns((prev) => ({ ...prev, ...nextCountdowns }));
      }
    };

    const interval = window.setInterval(tick, 400);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        tick();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isOpen, delaySec]);

  const completedCount = activeChannels.filter((c) => states[c.id] === 'done').length;
  const totalCount = activeChannels.length;
  const isAllDone = totalCount === 0 || completedCount >= totalCount;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 100;

  // Persist unlock automatically once all channels are verified
  useEffect(() => {
    if (isOpen && isAllDone && !isPreview && totalCount > 0) {
      markSocialLockerUnlocked();
    }
  }, [isOpen, isAllDone, isPreview, totalCount]);

  const handleChannelClick = (channel: SocialLockerChannel) => {
    if (states[channel.id] === 'done' || states[channel.id] === 'verifying') return;
    startedAtRef.current[channel.id] = Date.now();
    setStates((prev) => ({ ...prev, [channel.id]: 'verifying' }));
    setCountdowns((prev) => ({ ...prev, [channel.id]: delaySec }));
  };

  const handleFinalOpen = () => {
    if (!isPreview) {
      markSocialLockerUnlocked();
    }
    onUnlocked?.();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md p-0 overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
        {/* Top Accent Header */}
        <div className="p-5 pb-4 bg-gradient-to-b from-primary/10 via-primary/5 to-transparent border-b border-border/60">
          <DialogHeader className="text-left space-y-2">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  isAllDone
                    ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
                    : 'bg-primary/15 text-primary border border-primary/25'
                }`}
              >
                {isAllDone ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
              </div>
              <div className="min-w-0 flex-1 pr-6">
                <DialogTitle className="text-base sm:text-lg font-extrabold leading-tight text-foreground">
                  {isAllDone ? 'Akses Gratis Terbuka!' : settings.title}
                </DialogTitle>
                {isPreview && (
                  <Badge variant="secondary" className="text-[10px] mt-1">
                    Mode Preview Admin
                  </Badge>
                )}
              </div>
            </div>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
              {isAllDone
                ? 'Terima kasih sudah mendukung kami! Silakan klik tombol di bawah untuk langsung mengakses file / aplikasi Anda.'
                : settings.subtitle}
            </DialogDescription>
          </DialogHeader>

          {/* Target Item Pill */}
          {itemTitle && (
            <div className="mt-3 flex items-center gap-2 px-3 py-2 rounded-xl bg-background/80 border border-border/70 text-xs">
              <Gift className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="text-muted-foreground shrink-0">Item:</span>
              <span className="font-semibold text-foreground truncate">{itemTitle}</span>
            </div>
          )}
        </div>

        {/* Body: Progress + Social Steps */}
        <div className="p-5 space-y-4">
          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-muted-foreground">Progres Verifikasi</span>
              <span
                className={`font-bold ${
                  isAllDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-primary'
                }`}
              >
                {completedCount}/{totalCount} Selesai
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isAllDone ? 'bg-emerald-500' : 'bg-primary'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Channel Step Cards */}
          <div className="space-y-2.5">
            {activeChannels.map((channel, idx) => {
              const st = states[channel.id] || 'idle';
              const remaining = countdowns[channel.id] ?? delaySec;
              const meta = getPlatformMeta(channel.platform);
              const Icon = meta.icon;

              return (
                <div
                  key={channel.id}
                  className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-all ${
                    st === 'done'
                      ? 'bg-emerald-500/10 border-emerald-500/30'
                      : st === 'verifying'
                      ? 'bg-amber-500/5 border-amber-500/30'
                      : 'bg-background border-border hover:border-primary/40'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${
                        st === 'done' ? 'bg-emerald-500 text-white' : meta.bgClass
                      }`}
                    >
                      {st === 'done' ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Icon className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-foreground truncate">
                        {idx + 1}. {channel.label}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {st === 'done'
                          ? 'Terverifikasi — terima kasih!'
                          : st === 'verifying'
                          ? `Memverifikasi... (${remaining}d)`
                          : 'Klik tombol di kanan lalu ikuti akun'}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {st === 'done' ? (
                      <Badge className="bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-[11px] font-bold px-2.5 py-1">
                        Selesai
                      </Badge>
                    ) : st === 'verifying' ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled
                        className="h-8 text-xs gap-1.5 px-2.5"
                      >
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
                        <span className="font-mono">{remaining}d</span>
                      </Button>
                    ) : (
                      <a
                        href={channel.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handleChannelClick(channel)}
                      >
                        <Button
                          type="button"
                          size="sm"
                          className={`h-8 text-xs font-bold gap-1.5 px-3 shadow-xs ${meta.btnClass}`}
                        >
                          <span>{channel.action_text || 'Follow'}</span>
                          <ExternalLink className="w-3 h-3" />
                        </Button>
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Final Unlock / Download CTA */}
          <div className="pt-2 space-y-2">
            {isAllDone ? (
              targetUrl && targetUrl !== '#' ? (
                <a
                  href={targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleFinalOpen}
                  className="block w-full"
                >
                  <Button
                    type="button"
                    className="w-full h-11 text-sm font-extrabold gap-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md animate-in zoom-in-95 duration-200"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Buka / Download Sekarang</span>
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </a>
              ) : (
                <Button
                  type="button"
                  onClick={handleFinalOpen}
                  className="w-full h-11 text-sm font-extrabold gap-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md animate-in zoom-in-95 duration-200"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Download Sekarang</span>
                </Button>
              )
            ) : (
              <Button
                type="button"
                disabled
                className="w-full h-11 text-xs sm:text-sm font-bold gap-2 rounded-xl"
              >
                <Lock className="w-4 h-4" />
                <span>
                  Selesaikan {totalCount - completedCount} langkah lagi untuk membuka
                </span>
              </Button>
            )}

            <p className="text-[10px] text-center text-muted-foreground">
              {settings.remember_days > 0
                ? `Cukup sekali saja — akses gratis lainnya langsung terbuka selama ${settings.remember_days} hari.`
                : 'Gratis 100% tanpa perlu login atau daftar akun.'}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
