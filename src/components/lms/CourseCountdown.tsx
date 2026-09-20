import React, { useState, useEffect } from 'react';
import { Clock, Flame, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface CourseCountdownProps {
  endDate: string;
  title?: string;
  badgeText?: string;
  compact?: boolean;
  className?: string;
}

export function CourseCountdown({
  endDate,
  title = 'Promo Spesial Berakhir Dalam:',
  badgeText = 'Promo Terbatas',
  compact = false,
  className = '',
}: CourseCountdownProps) {
  const calculateTimeLeft = () => {
    if (!endDate) return null;
    const target = new Date(endDate).getTime();
    const now = new Date().getTime();
    const difference = target - now;

    if (isNaN(target) || difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
    }

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
      isExpired: false,
    };
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    setTimeLeft(calculateTimeLeft());
    const interval = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(interval);
  }, [endDate]);

  if (!timeLeft) return null;

  const pad = (n: number) => (n < 10 ? `0${n}` : n.toString());

  if (timeLeft.isExpired) {
    if (compact) {
      return (
        <span className="text-[10px] text-muted-foreground font-medium flex items-center gap-1">
          <Clock className="w-3 h-3 text-muted-foreground" /> Promo berakhir
        </span>
      );
    }
    return (
      <div className={`p-3 rounded-xl border border-border/80 bg-muted/30 text-center ${className}`}>
        <p className="text-xs font-semibold text-muted-foreground flex items-center justify-center gap-1.5">
          <Clock className="w-3.5 h-3.5" /> Masa penawaran promo telah berakhir
        </p>
      </div>
    );
  }

  if (compact) {
    return (
      <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-500 text-[10px] font-semibold ${className}`}>
        <Flame className="w-3 h-3 text-amber-500 animate-pulse" />
        <span>Sisa {timeLeft.days > 0 ? `${timeLeft.days}h ` : ''}{pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:{pad(timeLeft.seconds)}</span>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border border-amber-500/40 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent p-4 sm:p-4.5 shadow-lg relative overflow-hidden backdrop-blur-sm ${className}`}
    >
      {/* Subtle background glow effect */}
      <div className="absolute -top-10 -right-10 w-28 h-28 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header bar */}
      <div className="flex items-center justify-between gap-2 mb-3 relative z-10">
        <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-amber-500 dark:text-amber-400">
          <Flame className="w-4 h-4 text-amber-500 shrink-0 animate-bounce" />
          <span className="line-clamp-1">{title}</span>
        </div>
        {badgeText && (
          <Badge className="bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/40 text-[10px] px-2 py-0.5 font-bold uppercase tracking-wider shrink-0">
            {badgeText}
          </Badge>
        )}
      </div>

      {/* Digits Grid */}
      <div className="grid grid-cols-4 gap-2 text-center relative z-10">
        <div className="flex flex-col items-center">
          <div className="w-full bg-background/80 dark:bg-black/60 border border-amber-500/30 rounded-xl py-2 px-1 shadow-sm font-mono font-black text-lg sm:text-2xl text-foreground">
            {pad(timeLeft.days)}
          </div>
          <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mt-1">
            Hari
          </span>
        </div>
        <div className="flex flex-col items-center">
          <div className="w-full bg-background/80 dark:bg-black/60 border border-amber-500/30 rounded-xl py-2 px-1 shadow-sm font-mono font-black text-lg sm:text-2xl text-foreground">
            {pad(timeLeft.hours)}
          </div>
          <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mt-1">
            Jam
          </span>
        </div>
        <div className="flex flex-col items-center">
          <div className="w-full bg-background/80 dark:bg-black/60 border border-amber-500/30 rounded-xl py-2 px-1 shadow-sm font-mono font-black text-lg sm:text-2xl text-foreground">
            {pad(timeLeft.minutes)}
          </div>
          <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mt-1">
            Menit
          </span>
        </div>
        <div className="flex flex-col items-center">
          <div className="w-full bg-background/80 dark:bg-black/60 border border-amber-500/30 rounded-xl py-2 px-1 shadow-sm font-mono font-black text-lg sm:text-2xl text-amber-500 dark:text-amber-400">
            {pad(timeLeft.seconds)}
          </div>
          <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mt-1">
            Detik
          </span>
        </div>
      </div>
    </div>
  );
}

export default CourseCountdown;
