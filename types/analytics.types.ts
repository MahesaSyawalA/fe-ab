export interface AnalyticsParams {
  /** YYYY-MM-DD, kosong = bulan berjalan. */
  from?: string;
  to?: string;
  id_user?: string;
  id_squad?: string;
  tipe_outlet?: string;
  limit?: number;
}

export interface SiklusPenjualanItem {
  id_tiket: string;
  judul: string;
  nama_outlet: string;
  nama_sales: string;
  tanggal_penawaran_awal: string | null;
  tanggal_closing: string | null;
  durasi_hari: number;
}

export interface SiklusPenjualan {
  jumlah_tiket: number;
  rata_rata_hari: number | null;
  tercepat_hari: number | null;
  terlama_hari: number | null;
  items: SiklusPenjualanItem[];
}

export interface PerformaSalesItem {
  id_user: string;
  nama: string;
  jumlah_kunjungan: number;
  jumlah_tiket_won: number;
  revenue: number;
  revenue_per_kunjungan: number | null;
  /** Hanya terisi untuk direktur/admin. */
  biaya: number | null;
  roi_persen: number | null;
}

export interface PerformaSales {
  ringkasan: {
    total_revenue: number;
    total_kunjungan: number;
    total_biaya: number | null;
    roi_persen: number | null;
  };
  items: PerformaSalesItem[];
}

export interface TopSpenderItem {
  id_pelanggan: string;
  nama_outlet: string;
  tipe_outlet: string;
  jumlah_po: number;
  total_nilai_po: number;
}

export interface KunjunganPerOutletItem {
  id_pelanggan: string;
  nama_outlet: string;
  tipe_outlet: string;
  alamat: string;
  total_kunjungan: number;
  jumlah_tiket: number;
  total_revenue: number;
}

export interface KunjunganClosingOutletItem {
  id_pelanggan: string;
  nama_outlet: string;
  tipe_outlet: string;
  alamat: string;
  jumlah_tiket_closing: number;
  total_kunjungan: number;
  total_revenue: number;
}

export interface SalesTopClosingOutletItem {
  id_user: string;
  nama_sales: string;
  id_squad: string | null;
  nama_squad: string | null;
  total_tiket_closing: number;
  total_revenue: number;
  total_kunjungan: number;
  outlet_terbanyak_dikunjungi: {
    id_pelanggan: string;
    nama_outlet: string;
    tipe_outlet: string;
    jumlah_kunjungan: number;
  } | null;
  daftar_outlet_closing: KunjunganClosingOutletItem[];
}

export interface OutletSalesKunjunganSummary {
  id_user: string;
  nama_sales: string;
  jumlah_kunjungan: number;
  jumlah_tiket_closing: number;
  total_revenue: number;
}

export interface LaporanOutletKunjunganClosingItem {
  id_pelanggan: string;
  nama_outlet: string;
  tipe_outlet: string;
  alamat: string;
  total_kunjungan: number;
  total_tiket_closing: number;
  total_revenue_closing: number;
  sales_paling_sering_kunjung: {
    id_user: string;
    nama_sales: string;
    jumlah_kunjungan: number;
  } | null;
  sales_paling_banyak_closing: {
    id_user: string;
    nama_sales: string;
    jumlah_tiket_closing: number;
    total_revenue: number;
  } | null;
  daftar_sales: OutletSalesKunjunganSummary[];
}

export interface RekapOutletKunjunganClosingResponse {
  ringkasan: {
    total_outlet: number;
    total_kunjungan: number;
    total_tiket_closing: number;
    total_revenue_closing: number;
  };
  items: LaporanOutletKunjunganClosingItem[];
}
