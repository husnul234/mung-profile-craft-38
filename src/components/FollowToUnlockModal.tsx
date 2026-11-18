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
        bgClass: 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 ring-1 ring-border/40',
        btnClass:
          'bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-zinc-950',
      };
    case 'youtube':
      return {
        icon: Youtube,
        bgClass: 'bg-red-600 text-white shadow-sm shadow-red-600/20',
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
      <DialogContent className="flex flex-col gap-0 w-[calc(100vw-2rem)] sm:w-full max-w-[460px] max-h-[90vh] p-0 overflow-y-auto overflow-x-hidden rounded-2xl border border-border/80 bg-card shadow-2xl">
        {/* Centered Premium Header (Zero overlap with top-right close X) */}
        <div className="relative px-5 pt-6 pb-5 bg-gradient-to-b from-primary/10 via-primary/[0.03] to-transparent border-b border-border/60">
          <DialogHeader className="flex flex-col items-center text-center space-y-2.5">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-sm ${
                isAllDone
                  ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 scale-105'
                  : 'bg-primary/15 text-primary border border-primary/25'
              }`}
            >
              {isAllDone ? <Unlock className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
            </div>

            <div className="space-y-1 max-w-full px-2">
              {isPreview && (
                <Badge variant="secondary" className="text-[10px] mb-1">
                  Mode Preview Admin
                </Badge>
              )}
              <DialogTitle className="text-base sm:text-lg font-extrabold tracking-tight text-foreground leading-snug text-center">
                {isAllDone ? 'Akses Gratis Terbuka!' : settings.title}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground leading-relaxed text-center">
                {isAllDone
                  ? 'Terima kasih sudah mendukung kami! Klik tombol di bawah untuk langsung mengakses item Anda.'
                  : settings.subtitle}
              </DialogDescription>
            </div>
          </DialogHeader>

          {/* Target Item Pill */}
          {itemTitle && (
            <div className="mt-4 flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-background/90 border border-border/80 text-xs shadow-2xs max-w-full">
              <Gift className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="text-muted-foreground shrink-0">Item:</span>
              <span className="font-bold text-foreground truncate">{itemTitle}</span>
            </div>
          )}
        </div>

        {/* Body: Progress + Social Steps + CTA */}
        <div className="p-4 sm:p-5 space-y-4 w-full min-w-0">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-muted-foreground">Progres Verifikasi</span>
              <span
                className={`font-bold px-2 py-0.5 rounded-full text-[11px] ${
                  isAllDone
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : 'bg-muted text-foreground'
                }`}
              >
                {completedCount}/{totalCount} Selesai
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-muted/80 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${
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
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border transition-all duration-200 ${
                    st === 'done'
                      ? 'bg-emerald-500/10 border-emerald-500/30'
                      : st === 'verifying'
                      ? 'bg-amber-500/5 border-amber-500/30'
                      : 'bg-background/70 border-border/80 hover:border-primary/40'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        st === 'done' ? 'bg-emerald-500 text-white' : meta.bgClass
                      }`}
                    >
                      {st === 'done' ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Icon className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-bold text-foreground truncate">
                        {idx + 1}. {channel.label}
                      </p>
                      <p className="text-[11px] text-muted-foreground leading-snug">
                        {st === 'done'
                          ? 'Terverifikasi — terima kasih!'
                          : st === 'verifying'
                          ? `Sedang memverifikasi... (${remaining} detik)`
                          : 'Buka profil & ikuti akun ini'}
                      </p>
                    </div>
                  </div>

                  <div className="w-full sm:w-auto shrink-0">
                    {st === 'done' ? (
                      <div className="flex items-center justify-center gap-1.5 w-full sm:w-auto bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-bold px-3 py-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Selesai</span>
                      </div>
                    ) : st === 'verifying' ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled
                        className="w-full sm:w-auto h-9 sm:h-8 text-xs gap-1.5 px-3 rounded-lg"
                      >
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
                        <span className="font-mono font-bold">{remaining}d</span>
                      </Button>
                    ) : (
                      <a
                        href={channel.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handleChannelClick(channel)}
                        className="block w-full sm:w-auto"
                      >
                        <Button
                          type="button"
                          size="sm"
                          className={`w-full sm:w-auto h-9 sm:h-8 text-xs font-bold gap-1.5 px-3.5 rounded-lg shadow-xs ${meta.btnClass}`}
                        >
                          <span>{channel.action_text || 'Follow'}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </Button>
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Final Unlock / Download CTA */}
          <div className="pt-1 space-y-2.5">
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
                    className="w-full min-h-[44px] h-auto py-2.5 px-4 text-xs sm:text-sm font-extrabold gap-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md shadow-emerald-600/20 whitespace-normal text-center"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>Buka / Download Sekarang</span>
                    <ExternalLink className="w-4 h-4 shrink-0" />
                  </Button>
                </a>
              ) : (
                <Button
                  type="button"
                  onClick={handleFinalOpen}
                  className="w-full min-h-[44px] h-auto py-2.5 px-4 text-xs sm:text-sm font-extrabold gap-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md shadow-emerald-600/20 whitespace-normal text-center"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Download Sekarang</span>
                </Button>
              )
            ) : (
              <Button
                type="button"
                disabled
                className="w-full min-h-[44px] h-auto py-2.5 px-4 text-xs sm:text-sm font-bold gap-2 rounded-xl whitespace-normal text-center leading-snug"
              >
                <Lock className="w-4 h-4 shrink-0" />
                <span>
                  Selesaikan {totalCount - completedCount} langkah lagi untuk membuka
                </span>
              </Button>
            )}

            <p className="text-[11px] text-center text-muted-foreground leading-relaxed px-1">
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
