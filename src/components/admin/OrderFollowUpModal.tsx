import React, { useState, useEffect, useMemo } from 'react';
import { Order, PaymentSettings, DEFAULT_PAYMENT_SETTINGS } from '@/types/orders';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  MessageCircle,
  Copy,
  Check,
  ExternalLink,
  Clock,
  RotateCcw,
  Sparkles,
  Send,
  User,
  GraduationCap,
  Package,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';

interface OrderFollowUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
  paymentSettings?: PaymentSettings | null;
}

type FollowUpStage = 'stage_1' | 'stage_2' | 'stage_3';

/**
 * Normalisasi nomor WhatsApp format internasional Indonesia (628xxx)
 */
export function normalizeWhatsappNumber(phone: string): string {
  let clean = (phone || '').replace(/[^0-9]/g, '');
  if (clean.startsWith('0')) {
    clean = '62' + clean.slice(1);
  } else if (clean.startsWith('8')) {
    clean = '62' + clean;
  }
  return clean;
}

export function OrderFollowUpModal({
  isOpen,
  onClose,
  order,
  paymentSettings,
}: OrderFollowUpModalProps) {
  const [activeStage, setActiveStage] = useState<FollowUpStage>('stage_1');
  const [customMessage, setCustomMessage] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const bankName = paymentSettings?.bank_name || DEFAULT_PAYMENT_SETTINGS.bank_name;
  const bankAccNumber = paymentSettings?.bank_account_number || DEFAULT_PAYMENT_SETTINGS.bank_account_number;
  const bankAccHolder = paymentSettings?.bank_account_holder || DEFAULT_PAYMENT_SETTINGS.bank_account_holder;

  const originUrl = typeof window !== 'undefined' ? window.location.origin : 'https://pakhusnul.id';

  // Format nominal rupiah
  const formattedAmount = useMemo(() => {
    if (!order) return '0';
    return new Intl.NumberFormat('id-ID').format(order.total_amount || 0);
  }, [order]);

  // Hitung selisih waktu pasca checkout
  const timeSinceCheckout = useMemo(() => {
    if (!order?.created_at) return '';
    try {
      const created = new Date(order.created_at).getTime();
      const now = Date.now();
      const diffHours = Math.floor((now - created) / (1000 * 60 * 60));
      if (diffHours < 1) {
        const diffMins = Math.max(1, Math.floor((now - created) / (1000 * 60)));
        return `${diffMins} menit yang lalu`;
      }
      if (diffHours < 24) {
        return `${diffHours} jam yang lalu`;
      }
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays} hari yang lalu`;
    } catch {
      return '';
    }
  }, [order?.created_at]);

  // Template generators untuk 3 tahap
  const templates: Record<FollowUpStage, string> = useMemo(() => {
    if (!order) {
      return { stage_1: '', stage_2: '', stage_3: '' };
    }

    const buyerName = order.buyer_name || 'Kak';
    const itemTitle = order.item_title || 'Kursus/Produk Digital';
    const invoice = order.invoice || '';

    // Stage 1: 1–3 Jam (Cek Kendala & Bantu Transfer)
    const stage1 = `Halo Kak ${buyerName}, salam hangat dari tim Husnul Biopage! 👋

Terima kasih sudah melakukan pemesanan untuk:
📚 Materi/Kursus: ${itemTitle}
🧾 Invoice: #${invoice}
💰 Total Tagihan: Rp ${formattedAmount} (termasuk kode unik verifikasi)

Sekadar ingin mengonfirmasi, apakah ada kendala saat transfer atau akses nomor rekening yang bisa kami bantu?

Detail rekening tujuan pembayaran:
• Bank: ${bankName}
• No. Rekening: ${bankAccNumber}
• Atas Nama: ${bankAccHolder}
• Cek Detail Invoice: ${originUrl}/checkout?invoice=${invoice}

Jika ada pertanyaan seputar materi atau akses kelasnya, silakan langsung balas pesan ini ya Kak. Kami siap membantu! 😊✨`;

    // Stage 2: 24 Jam (Pengingat Santun & Simpan Akses Kelas)
    const stage2 = `Halo Kak ${buyerName}, selamat beraktivitas! 🌸

Sekadar mengingatkan dengan santun, pesanan *${itemTitle}* Kakak dengan invoice *#${invoice}* sebesar *Rp ${formattedAmount}* saat ini masih tersimpan di antrean sistem kami.

Kakak bisa langsung melihat instruksi pembayaran di link ini:
🔗 ${originUrl}/checkout?invoice=${invoice}

Atau transfer langsung ke:
• ${bankName}: ${bankAccNumber} (a.n ${bankAccHolder})
• Nominal Tepat: Rp ${formattedAmount}

Setelah transfer terverifikasi, akses materi/kelas akan otomatis terbuka di Dashboard Member Kakak (${originUrl}/member/login).

Jika ada yang ingin didiskusikan terlebih dahulu, jangan sungkan kabari kami ya. Terima kasih banyak! 🙏`;

    // Stage 3: 48–72 Jam (Konfirmasi Batas Waktu & Penutupan Sopan)
    const stage3 = `Halo Kak ${buyerName}, semoga kabarnya selalu sehat dan sukses ya. 🙏

Mengenai pesanan *#${invoice}* (${itemTitle}), kami ingin menginformasikan bahwa pesanan ini akan segera ditutup/dibatalkan otomatis oleh sistem untuk merapikan antrean pendaftaran.

Jika Kakak masih berencana bergabung dan mengakses materinya, tagihan masih dapat diselesaikan melalui tautan ini:
🔗 ${originUrl}/checkout?invoice=${invoice}

Namun jika saat ini Kakak belum berkesempatan bergabung, tidak masalah sama sekali ya Kak.

Terima kasih atas minat dan apresiasinya. Kapan pun Kakak siap, pintu kami selalu terbuka. Sukses selalu untuk project digital Kakak! 🚀✨`;

    return {
      stage_1: stage1,
      stage_2: stage2,
      stage_3: stage3,
    };
  }, [order, formattedAmount, bankName, bankAccNumber, bankAccHolder, originUrl]);

  // Update custom message saat stage berubah atau order berubah
  useEffect(() => {
    if (order) {
      setCustomMessage(templates[activeStage]);
    }
  }, [activeStage, order, templates]);

  // Reset stage saat modal dibuka kembali
  useEffect(() => {
    if (isOpen) {
      setActiveStage('stage_1');
      setCopied(false);
    }
  }, [isOpen]);

  if (!order) return null;

  const cleanPhone = normalizeWhatsappNumber(order.buyer_whatsapp);
  const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(customMessage)}`;

  const handleCopy = () => {
    if (!customMessage) return;
    navigator.clipboard.writeText(customMessage);
    setCopied(true);
    toast.success('Pesan WhatsApp disalin ke clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setCustomMessage(templates[activeStage]);
    toast.info('Pesan dikembalikan ke template awal.');
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[92vh] flex flex-col p-0 gap-0 overflow-hidden">
        {/* Header */}
        <DialogHeader className="p-4 sm:p-5 border-b bg-card">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <DialogTitle className="flex items-center gap-2 text-base sm:text-lg font-bold text-foreground">
                <span className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                </span>
                <span>Follow Up WhatsApp Pesanan</span>
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
                Pilih tahapan waktu follow up yang tepat untuk menyapa pembeli dengan santun, informatif, dan terstruktur.
              </DialogDescription>
            </div>
            {timeSinceCheckout && (
              <Badge variant="outline" className="text-[11px] font-medium shrink-0 bg-muted/50 gap-1 hidden sm:flex">
                <Clock className="w-3 h-3 text-muted-foreground" />
                <span>{timeSinceCheckout}</span>
              </Badge>
            )}
          </div>
        </DialogHeader>

        {/* Body Content */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1 text-xs">
          {/* Ringkasan Pesanan Card */}
          <div className="p-3.5 rounded-xl bg-muted/40 border border-border space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-border/60">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-bold text-xs text-foreground truncate">{order.buyer_name}</span>
                <span className="text-muted-foreground font-mono text-[11px]">• {cleanPhone}</span>
              </div>
              <Badge
                variant="outline"
                className="w-fit text-[10px] font-mono border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-500/5 font-bold"
              >
                #{order.invoice} • Menunggu Bayar
              </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 text-muted-foreground truncate">
                {order.item_type === 'course' ? (
                  <GraduationCap className="w-3.5 h-3.5 text-primary shrink-0" />
                ) : (
                  <Package className="w-3.5 h-3.5 text-primary shrink-0" />
                )}
                <span className="text-foreground font-medium truncate">{order.item_title}</span>
              </div>
              <div className="flex items-center sm:justify-end gap-1.5 font-mono">
                <span className="text-muted-foreground">Total Tagihan:</span>
                <strong className="text-primary font-bold text-xs">Rp {formattedAmount}</strong>
                {order.unique_code > 0 && (
                  <span className="text-[10px] text-muted-foreground">(unik: +{order.unique_code})</span>
                )}
              </div>
            </div>
          </div>

          {/* Preset Tabs */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-foreground flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Pilih Tahapan Follow Up:</span>
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                title="Kembalikan teks ke template asli"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Template</span>
              </button>
            </label>

            <Tabs value={activeStage} onValueChange={(val) => setActiveStage(val as FollowUpStage)}>
              <TabsList className="grid grid-cols-3 h-auto p-1 bg-muted/60 border border-border rounded-xl gap-1">
                <TabsTrigger
                  value="stage_1"
                  className="flex flex-col items-center py-2 px-1 text-center rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-xs transition-all"
                >
                  <span className="text-[11px] font-bold">Follow Up 1</span>
                  <span className="text-[9px] text-muted-foreground hidden sm:inline">1–3 Jam (Cek Kendala)</span>
                  <span className="text-[9px] text-muted-foreground sm:hidden">1–3 Jam</span>
                </TabsTrigger>

                <TabsTrigger
                  value="stage_2"
                  className="flex flex-col items-center py-2 px-1 text-center rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-xs transition-all"
                >
                  <span className="text-[11px] font-bold">Follow Up 2</span>
                  <span className="text-[9px] text-muted-foreground hidden sm:inline">24 Jam (Pengingat Santun)</span>
                  <span className="text-[9px] text-muted-foreground sm:hidden">24 Jam</span>
                </TabsTrigger>

                <TabsTrigger
                  value="stage_3"
                  className="flex flex-col items-center py-2 px-1 text-center rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-xs transition-all"
                >
                  <span className="text-[11px] font-bold">Follow Up 3</span>
                  <span className="text-[9px] text-muted-foreground hidden sm:inline">48–72 Jam (Batas Waktu)</span>
                  <span className="text-[9px] text-muted-foreground sm:hidden">Final</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Textarea Preview & Edit */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Isi Pesan WhatsApp (Dapat diedit bebas sebelum dikirim):</span>
              <span className="font-mono text-[10px]">{customMessage.length} karakter</span>
            </div>
            <Textarea
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              rows={9}
              className="font-mono text-xs leading-relaxed bg-card resize-y min-h-[180px] p-3 rounded-xl border-border focus-visible:ring-1 focus-visible:ring-primary shadow-2xs"
              placeholder="Tulis pesan follow up di sini..."
            />
            <p className="text-[10px] text-muted-foreground italic">
              Tips: Gunakan tanda bintang (*) untuk teks tebal di WhatsApp, contoh: *pesanan*.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <DialogFooter className="p-4 sm:p-5 border-t bg-card gap-2 flex-col-reverse sm:flex-row sm:justify-between items-stretch sm:items-center">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-xs h-9"
          >
            Tutup
          </Button>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="text-xs h-9 gap-1.5 font-medium"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Tersalin' : 'Salin Pesan'}</span>
            </Button>

            <Button
              type="button"
              size="sm"
              asChild
              className="text-xs h-9 font-bold bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 shadow-xs"
            >
              <a href={waUrl} target="_blank" rel="noopener noreferrer">
                <Send className="w-3.5 h-3.5" />
                <span>Kirim ke WhatsApp</span>
              </a>
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
