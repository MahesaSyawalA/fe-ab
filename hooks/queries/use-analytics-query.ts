import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { analyticsService } from '@/services/analytics-service';
import type { AnalyticsParams } from '@/types/analytics.types';

export const analyticsKeys = {
  all: ['analytics'] as const,
  siklus: (p: AnalyticsParams) => [...analyticsKeys.all, 'siklus', p] as const,
  performa: (p: AnalyticsParams) => [...analyticsKeys.all, 'performa', p] as const,
  topSpenders: (p: AnalyticsParams) => [...analyticsKeys.all, 'top-spenders', p] as const,
  kunjunganPerOutlet: (p: AnalyticsParams) =>
    [...analyticsKeys.all, 'kunjungan-per-outlet', p] as const,
  salesClosingOutlet: (p: AnalyticsParams) =>
    [...analyticsKeys.all, 'sales-closing-outlet', p] as const,
  rekapOutletKunjunganClosing: (p: AnalyticsParams) =>
    [...analyticsKeys.all, 'rekap-outlet-kunjungan-closing', p] as const,
};

export const useSiklusPenjualanQuery = (params: AnalyticsParams) =>
  useQuery({
    queryKey: analyticsKeys.siklus(params),
    queryFn: () => analyticsService.getSiklusPenjualan(params),
    refetchOnWindowFocus: true,
  });

export const usePerformaSalesQuery = (params: AnalyticsParams) =>
  useQuery({
    queryKey: analyticsKeys.performa(params),
    queryFn: () => analyticsService.getPerformaSales(params),
    refetchOnWindowFocus: true,
  });

export const useTopSpendersQuery = (params: AnalyticsParams) =>
  useQuery({
    queryKey: analyticsKeys.topSpenders(params),
    queryFn: () => analyticsService.getTopSpenders(params),
    refetchOnWindowFocus: true,
  });

export const useKunjunganPerOutletQuery = (params: AnalyticsParams) =>
  useQuery({
    queryKey: analyticsKeys.kunjunganPerOutlet(params),
    queryFn: () => analyticsService.getKunjunganPerOutlet(params),
    meta: { suppressToast: true },
    retry: (failureCount, error) =>
      isAxiosError(error) && error.response?.status === 404 ? false : failureCount < 2,
  });

export const useSalesClosingOutletQuery = (params: AnalyticsParams) =>
  useQuery({
    queryKey: analyticsKeys.salesClosingOutlet(params),
    queryFn: () => analyticsService.getSalesClosingOutlet(params),
    meta: { suppressToast: true },
    retry: (failureCount, error) =>
      isAxiosError(error) && error.response?.status === 404 ? false : failureCount < 2,
  });

export const useRekapOutletKunjunganClosingQuery = (params: AnalyticsParams) =>
  useQuery({
    queryKey: analyticsKeys.rekapOutletKunjunganClosing(params),
    queryFn: () => analyticsService.getRekapOutletKunjunganClosing(params),
    meta: { suppressToast: true },
    retry: (failureCount, error) =>
      isAxiosError(error) && error.response?.status === 404 ? false : failureCount < 2,
  });
