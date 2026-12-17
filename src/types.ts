export type TribunKey = 'vip' | 'timur' | 'utara' | 'selatan';

export interface TribunInfo {
  key: TribunKey;
  name: string;
  shortName: string;
  price: number;
  remaining: number;
  quota: number;
  gate: string;
}

export interface MatchItem {
  id: string;
  title: string;
  league: string;
  fullDate: string;
  shortDate: string;
  compactDate: string;
  time: string;
  stadium: string;
  featured: boolean;
  tribuns: Record<TribunKey, TribunInfo>;
}

export type OrderStatus = 'Lunas' | 'Menunggu Pembayaran' | 'Selesai' | 'Ditolak';

export type PaymentMethodId = 'qris' | 'bank_transfer' | 'ewallet';

export interface OrderItem {
  id: string;
  ticketCode: string;
  matchId: string;
  matchTitle: string;
  league: string;
  matchDate: string;
  stadium: string;
  tribunKey: TribunKey;
  tribunName: string;
  gate: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  buyerName: string;
  buyerNik: string;
  buyerEmail: string;
  status: OrderStatus;
  paymentMethod: PaymentMethodId;
  createdAt: string;
  expiresAt?: number;
}

export interface UserProfile {
  name: string;
  email: string;
  nik: string;
  role: 'supporter' | 'admin';
}

export type SupporterScreen =
  | 'login'
  | 'beranda'
  | 'jadwal'
  | 'pilih-tribun'
  | 'pemesanan'
  | 'pembayaran'
  | 'tiket-saya'
  | 'e-ticket'
  | 'akun';

export type AdminSection =
  | 'dashboard'
  | 'pertandingan'
  | 'tribun'
  | 'pemesanan'
  | 'verifikasi'
  | 'laporan';

export interface DailySalesPoint {
  day: string;
  tickets: number;
}
