import React, { useState, useCallback, useRef } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { AlertTriangle, Trash2, HelpCircle, RefreshCw, Layers, CheckCircle2 } from 'lucide-react';

export interface ConfirmOptions {
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'default' | 'destructive' | 'warning' | 'success';
  icon?: 'trash' | 'alert' | 'info' | 'refresh' | 'layers' | 'check';
}

export function useConfirmDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<ConfirmOptions>({
    title: '',
    description: '',
    confirmText: 'Konfirmasi',
    cancelText: 'Batal',
    variant: 'default',
    icon: 'info',
  });

  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback((opts: ConfirmOptions): Promise<boolean> => {
    setOptions({
      confirmText: opts.variant === 'destructive' ? 'Ya, Hapus' : 'Konfirmasi',
      cancelText: 'Batal',
      variant: 'default',
      icon: opts.variant === 'destructive' ? 'trash' : 'info',
      ...opts,
    });
    setIsOpen(true);

    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
    });
  }, []);

  const handleConfirm = () => {
    setIsOpen(false);
    if (resolverRef.current) {
      resolverRef.current(true);
      resolverRef.current = null;
    }
  };

  const handleCancel = () => {
    setIsOpen(false);
    if (resolverRef.current) {
      resolverRef.current(false);
      resolverRef.current = null;
    }
  };

  const getIcon = () => {
    switch (options.icon) {
      case 'trash':
        return (
          <div className="w-11 h-11 rounded-full bg-destructive/15 text-destructive flex items-center justify-center shrink-0 ring-4 ring-destructive/10">
            <Trash2 className="w-5 h-5" />
          </div>
        );
      case 'alert':
        return (
          <div className="w-11 h-11 rounded-full bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0 ring-4 ring-amber-500/10">
            <AlertTriangle className="w-5 h-5" />
          </div>
        );
      case 'refresh':
        return (
          <div className="w-11 h-11 rounded-full bg-blue-500/15 text-blue-500 flex items-center justify-center shrink-0 ring-4 ring-blue-500/10">
            <RefreshCw className="w-5 h-5" />
          </div>
        );
      case 'layers':
        return (
          <div className="w-11 h-11 rounded-full bg-primary/15 text-primary flex items-center justify-center shrink-0 ring-4 ring-primary/10">
            <Layers className="w-5 h-5" />
          </div>
        );
      case 'check':
        return (
          <div className="w-11 h-11 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0 ring-4 ring-emerald-500/10">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        );
      default:
        return (
          <div className="w-11 h-11 rounded-full bg-primary/15 text-primary flex items-center justify-center shrink-0 ring-4 ring-primary/10">
            <HelpCircle className="w-5 h-5" />
          </div>
        );
    }
  };

  const ConfirmDialog = (
    <AlertDialog open={isOpen} onOpenChange={(open) => { if (!open) handleCancel(); }}>
      <AlertDialogContent className="sm:max-w-[440px] border-border/80 bg-card/95 backdrop-blur-md shadow-2xl rounded-2xl p-6">
        <AlertDialogHeader className="space-y-3">
          <div className="flex items-center gap-3">
            {getIcon()}
            <AlertDialogTitle className="text-base sm:text-lg font-bold leading-tight">
              {options.title}
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-sm text-muted-foreground leading-relaxed pt-1">
            {options.description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="mt-5 gap-2 sm:gap-2">
          <AlertDialogCancel
            onClick={handleCancel}
            className="rounded-xl border-border/60 hover:bg-muted/80 text-sm font-medium"
          >
            {options.cancelText || 'Batal'}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            className={`rounded-xl text-sm font-semibold shadow-md ${
              options.variant === 'destructive'
                ? 'bg-destructive hover:bg-destructive/90 text-destructive-foreground'
                : options.variant === 'warning'
                ? 'bg-amber-600 hover:bg-amber-700 text-white'
                : 'bg-primary hover:bg-primary/90 text-primary-foreground'
            }`}
          >
            {options.confirmText || 'Konfirmasi'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  return { confirm, ConfirmDialog };
}
