export type OrderItemType = 'course' | 'product' | 'bundle' | 'skill';
export type OrderStatus = 'pending' | 'paid' | 'cancelled';
export type PaymentMethod = 'manual_transfer' | 'qris';

export type DiscountType = 'percentage' | 'fixed';
export type CouponApplicableTo = 'all' | 'course' | 'product' | 'bundle' | 'skill';

export interface Coupon {
  id: string;
  code: string;
  name: string;
  discount_type: DiscountType;
  discount_value: number;
  max_discount_amount?: number | null;
  min_purchase_amount?: number | null;
  max_uses?: number | null;
  used_count: number;
  start_date?: string | null;
  end_date?: string | null;
  applicable_to: CouponApplicableTo;
  specific_item_id?: string | null;
  specific_item_ids?: string[] | null;
  specific_item_name?: string | null;
  is_active: boolean;
  show_to_members?: boolean;
  created_at?: string;
  updated_at?: string;
}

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
  coupon_code?: string | null;
  discount_amount?: number;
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
