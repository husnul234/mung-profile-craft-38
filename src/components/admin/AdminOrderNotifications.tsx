import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Order } from '@/types/orders';
import {
  playOrderChime,
  isOrderSoundEnabled,
  setOrderSoundEnabled,
} from '@/utils/orderAudioNotification';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Bell,
  Volume2,
  VolumeX,
  ExternalLink,
  GraduationCap,
  Package,
  Clock,
  CheckCircle2,
  Phone,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { id } from 'date-fns/locale';

function getLocalOrders(): Order[] {
  try {
    const raw = localStorage.getItem('local_orders_data');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export const AdminOrderNotifications: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => isOrderSoundEnabled());

  // Track known order IDs to only trigger notifications on NEW orders (not initial load)
  const knownOrderIdsRef = useRef<Set<string>>(new Set());
  const hasInitializedRef = useRef<boolean>(false);

  // Fetch orders with periodic polling fallback (every 15s)
  const { data: allOrders = [], refetch } = useQuery({
    queryKey: ['admin-order-notifications'],
    queryFn: async (): Promise<Order[]> => {
      let remoteOrders: Order[] = [];
      try {
        const { data, error } = await (supabase as any)
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50);

        if (!error && data) {
          remoteOrders = data;
        }
      } catch (err) {
        console.warn('Error fetching orders for notifications:', err);
      }

      // Merge with local fallback
      const local = getLocalOrders();
      const map = new Map<string, Order>();
      remoteOrders.forEach((o) => map.set(o.id || o.invoice, o));
      local.forEach((o) => {
        if (!map.has(o.id || o.invoice)) {
          map.set(o.id || o.invoice, o);
        }
      });

      return Array.from(map.values()).sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    },
    refetchInterval: 15000,
    staleTime: 5000,
  });

  // Handler for notifying new order
  const notifyNewOrder = (order: Order) => {
    // Play chime sound
    playOrderChime();

    // Show toast
    toast.info(`🔔 Pesanan Baru Masuk! #${order.invoice}`, {
      description: `${order.buyer_name} • ${order.item_title} (Rp ${order.total_amount?.toLocaleString('id-ID')})`,
      action: {
        label: 'Lihat Pesanan',
        onClick: () => navigate('/admin/orders'),
      },
      duration: 10000,
    });
  };

  // Watch query changes to trigger alerts for incoming new orders
  useEffect(() => {
    if (allOrders.length === 0) return;

    if (!hasInitializedRef.current) {
      // First time loading: mark all existing orders as known without triggering alerts
      allOrders.forEach((o) => {
        const key = o.id || o.invoice;
        if (key) knownOrderIdsRef.current.add(key);
      });
      hasInitializedRef.current = true;
      return;
    }

    // Check if there are newly arrived orders
    allOrders.forEach((order) => {
      const key = order.id || order.invoice;
      if (key && !knownOrderIdsRef.current.has(key)) {
        knownOrderIdsRef.current.add(key);
        // Only alert if it's pending or recent
        if (order.status === 'pending') {
          notifyNewOrder(order);
        }
      }
    });
  }, [allOrders]);

  // Realtime Supabase Channel
  useEffect(() => {
    const channel = supabase
      .channel('admin-order-notifications-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          queryClient.invalidateQueries({ queryKey: ['admin-order-notifications'] });
          queryClient.invalidateQueries({ queryKey: ['admin-orders'] });

          if (payload.eventType === 'INSERT') {
            const newOrder = payload.new as Order;
            const key = newOrder.id || newOrder.invoice;
            if (key && !knownOrderIdsRef.current.has(key)) {
              knownOrderIdsRef.current.add(key);
              notifyNewOrder(newOrder);
            }
          }
        }
      )
      .subscribe();

    // In-browser custom event listener (for orders created in same app/other tabs)
    const handleLocalOrder = (e: Event) => {
      const customEvent = e as CustomEvent<Order>;
      if (customEvent.detail) {
        const newOrder = customEvent.detail;
        const key = newOrder.id || newOrder.invoice;
        if (key && !knownOrderIdsRef.current.has(key)) {
          knownOrderIdsRef.current.add(key);
          notifyNewOrder(newOrder);
        }
        refetch();
      }
    };

    window.addEventListener('new-order-created', handleLocalOrder);

    return () => {
      supabase.removeChannel(channel);
      window.removeEventListener('new-order-created', handleLocalOrder);
    };
  }, [queryClient, refetch]);

  // Toggle sound
  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    setOrderSoundEnabled(next);
    if (next) {
      playOrderChime(true);
      toast.success('Suara notifikasi pesanan diaktifkan');
    } else {
      toast.info('Suara notifikasi pesanan dinonaktifkan (bisu)');
    }
  };

  // Filter pending orders
  const pendingOrders = useMemo(() => {
    return allOrders.filter((o) => o.status === 'pending');
  }, [allOrders]);

  const pendingCount = pendingOrders.length;

  const handleOpenOrder = (order: Order) => {
    setIsOpen(false);
    navigate('/admin/orders');
  };

  const formatRelativeTime = (dateStr: string) => {
    try {
      return formatDistanceToNow(new Date(dateStr), { addSuffix: true, locale: id });
    } catch {
      return dateStr;
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative h-8 w-8 md:h-9 md:w-9 rounded-md border-border/60 hover:bg-muted/80 transition-colors"
          aria-label="Notifikasi Pesanan"
        >
          <Bell className={`h-4 w-4 ${pendingCount > 0 ? 'text-amber-500 dark:text-amber-400' : 'text-muted-foreground'}`} />
          {pendingCount > 0 && (
            <>
              {/* Pulse effect */}
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-red-600 text-[10px] font-bold text-white items-center justify-center shadow">
                  {pendingCount > 9 ? '9+' : pendingCount}
                </span>
              </span>
            </>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[320px] sm:w-[380px] p-0 shadow-2xl border-border/80 bg-popover/98 backdrop-blur"
      >
        {/* Header */}
        <div className="p-3 sm:p-4 border-b border-border/60 flex items-center justify-between gap-2 bg-muted/30">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
              <Bell className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-foreground leading-tight">
                Notifikasi Pesanan
              </h4>
              <p className="text-[11px] text-muted-foreground">
                {pendingCount > 0
                  ? `${pendingCount} pesanan menunggu pembayaran`
                  : 'Semua pesanan lunas / diproses'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-foreground"
              onClick={handleToggleSound}
              title={soundEnabled ? 'Suara Aktif (Klik untuk bisukan)' : 'Suara Bisu (Klik untuk aktifkan)'}
              aria-label="Toggle Sound"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-emerald-500" />
              ) : (
                <VolumeX className="h-4 w-4 text-muted-foreground" />
              )}
            </Button>
          </div>
        </div>

        {/* List of Pending Orders */}
        <ScrollArea className="max-h-[340px] overflow-y-auto">
          {pendingCount === 0 ? (
            <div className="py-8 px-4 text-center flex flex-col items-center justify-center text-muted-foreground">
              <div className="h-10 w-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-2">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-foreground">Tidak Ada Pesanan Pending</p>
              <p className="text-xs text-muted-foreground mt-0.5 max-w-[240px]">
                Semua invoice telah disetujui atau belum ada transaksi baru yang masuk.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/40">
              {pendingOrders.map((order) => {
                const isCourse = order.item_type === 'course';
                return (
                  <div
                    key={order.id || order.invoice}
                    onClick={() => handleOpenOrder(order)}
                    className="p-3 hover:bg-muted/50 cursor-pointer transition-colors group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-[11px] font-semibold text-foreground">
                          #{order.invoice}
                        </span>
                        <Badge
                          variant="secondary"
                          className="text-[10px] px-1.5 py-0 bg-amber-500/15 text-amber-500 border-amber-500/30"
                        >
                          Menunggu Bayar
                        </Badge>
                      </div>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1 shrink-0">
                        <Clock className="h-3 w-3" />
                        {formatRelativeTime(order.created_at)}
                      </span>
                    </div>

                    <div className="mt-1.5">
                      <div className="text-xs font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                        {order.buyer_name}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-0.5">
                        {isCourse ? (
                          <GraduationCap className="h-3 w-3 text-primary shrink-0" />
                        ) : (
                          <Package className="h-3 w-3 text-primary shrink-0" />
                        )}
                        <span className="truncate">{order.item_title}</span>
                      </div>
                    </div>

                    <div className="mt-2 pt-1.5 border-t border-border/30 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground text-[11px]">Total Tagihan:</span>
                      <span className="font-bold text-amber-500 dark:text-amber-400">
                        Rp {order.total_amount?.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>

        {/* Footer */}
        <div className="p-2.5 border-t border-border/60 bg-muted/20 flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-xs font-medium justify-center gap-1.5 h-8 text-primary hover:text-primary hover:bg-primary/10"
            onClick={() => {
              setIsOpen(false);
              navigate('/admin/orders');
            }}
          >
            <span>Buka Semua Pesanan</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};
