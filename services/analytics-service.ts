import { api } from '@/lib/axios';
import type { ApiResponse } from '@/types/api.types';
import type {
  AnalyticsParams,
  KunjunganPerOutletItem,
  PerformaSales,
  RekapOutletKunjunganClosingResponse,
  SalesTopClosingOutletItem,
  SiklusPenjualan,
  TopSpenderItem,
} from '@/types/analytics.types';

async function fetchAnalytics<T>(path: string, params: AnalyticsParams): Promise<T> {
  const response = await api.get<ApiResponse<T>>(`/analytics/${path}`, { params });
  return response.data.data;
}

export const analyticsService = {
  getSiklusPenjualan: (params: AnalyticsParams) =>
    fetchAnalytics<SiklusPenjualan>('siklus-penjualan', params),
  getPerformaSales: (params: AnalyticsParams) =>
    fetchAnalytics<PerformaSales>('performa-sales', params),
  getTopSpenders: (params: AnalyticsParams) =>
    fetchAnalytics<TopSpenderItem[]>('top-spenders', params),
  getKunjunganPerOutlet: (params: AnalyticsParams) =>
    fetchAnalytics<KunjunganPerOutletItem[]>('kunjungan-per-outlet', params),
  getSalesClosingOutlet: (params: AnalyticsParams) =>
    fetchAnalytics<SalesTopClosingOutletItem[]>('sales-closing-outlet', params),
  getRekapOutletKunjunganClosing: (params: AnalyticsParams) =>
    fetchAnalytics<RekapOutletKunjunganClosingResponse>('rekap-outlet-kunjungan-closing', params),
};
