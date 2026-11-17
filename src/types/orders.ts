export type OrderItemType = 'course' | 'product' | 'bundle';
export type OrderStatus = 'pending' | 'paid' | 'cancelled';
export type PaymentMethod = 'manual_transfer' | 'qris';

export interface Order {
  id: string;
  invoice: string;
  user_id: string | null;
  buyer_name: string;
  buyer_email: string;
  buyer_whatsapp: string;
  item_type: OrderItemType;
  item_id: string;
  item_title: string;
  item_image_url?: string | null;
  original_price: number;
  price: number;
  unique_code: number;
  total_amount: number;
  payment_method: PaymentMethod;
  status: OrderStatus;
  notes?: string | null;
  affiliate_code?: string | null;
  created_at: string;
  updated_at: string;
  paid_at?: string | null;
}

export interface PaymentSettings {
  id?: string;
  bank_name: string;
  bank_account_number: string;
  bank_account_holder: string;
  qris_image_url?: string | null;
  whatsapp_number: string;
  instructions?: string;
  is_active?: boolean;
  updated_at?: string;
}

export const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  bank_name: 'BCA',
  bank_account_number: '1234567890',
  bank_account_holder: 'Husnul',
  whatsapp_number: '6288228511309',
  instructions: 'Silakan transfer sesuai nominal total tagihan (termasuk 3 digit kode unik) agar verifikasi pembayaran berjalan cepat.',
  is_active: true,
};
