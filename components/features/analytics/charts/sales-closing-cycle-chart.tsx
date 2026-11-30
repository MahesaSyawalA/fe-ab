'use client';

import * as React from 'react';
import {
  addDays,
  differenceInCalendarDays,
  endOfMonth,
  format,
  isValid,
  parseISO,
  startOfMonth,
  subDays,
  subMonths,
} from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { SurfaceCard } from '@/components/ui/surface-card';
import { useSiklusPenjualanQuery } from '@/hooks/queries/use-analytics-query';
import { currentMonthRange } from '@/lib/date-utils';
import { cn, toFiniteNumber } from '@/lib/utils';
import type { AnalyticsParams, SiklusPenjualan, SiklusPenjualanItem } from '@/types/analytics.types';

interface SalesClosingCycleChartProps {
  params: AnalyticsParams;
  currentData?: SiklusPenjualan;
  isLoading?: boolean;
}

interface CycleChartDatum {
  key: string;
  label: string;
  fullLabel: string;
  subLabel?: string;
  avgDays: number | null;
  ticketCount: number;
}

interface CycleTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: CycleChartDatum }>;
}

const TREND_MONTH_COUNT = 6;

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function buildFallbackCyclePoints(items: SiklusPenjualanItem[]): CycleChartDatum[] {
  const datedItems = items
    .flatMap((item) => {
      if (!item.tanggal_closing) return [];
      const closedAt = new Date(item.tanggal_closing);
      if (!isValid(closedAt)) return [];
      return [{ item, closedAt }];
    })
    .sort((a, b) => a.closedAt.getTime() - b.closedAt.getTime());

  if (datedItems.length === 0) return [];

  const byDay = new Map<string, { date: Date; durations: number[] }>();
  for (const { item, closedAt } of datedItems) {
    const dayKey = format(closedAt, 'yyyy-MM-dd');
    const entry = byDay.get(dayKey) ?? { date: closedAt, durations: [] };
    entry.durations.push(toFiniteNumber(item.durasi_hari));
    byDay.set(dayKey, entry);
  }

  if (byDay.size >= 2) {
    return Array.from(byDay.entries()).map(([dayKey, entry]) => ({
      key: dayKey,
      label: format(entry.date, 'd MMM', { locale: localeId }),
      fullLabel: format(entry.date, 'd MMMM yyyy', { locale: localeId }),
      avgDays: round1(
        entry.durations.reduce((sum, d) => sum + d, 0) / entry.durations.length,
      ),
      ticketCount: entry.durations.length,
    }));
  }

  return datedItems.map(({ item, closedAt }, idx) => ({
    key: item.id_tiket,
    label: `#${idx + 1}`,
    fullLabel: item.judul,
    subLabel: `${item.nama_outlet} · ${format(closedAt, 'd MMM yyyy', { locale: localeId })}`,
    avgDays: round1(toFiniteNumber(item.durasi_hari)),
    ticketCount: 1,
  }));
}

function resolvePeriodDates(from?: string, to?: string) {
  const fallback = currentMonthRange();
  const rawStart = parseISO(from || fallback.from);
  const rawEnd = parseISO(to || fallback.to);
  const start = isValid(rawStart) ? rawStart : parseISO(fallback.from);
  const end = isValid(rawEnd) ? rawEnd : parseISO(fallback.to);

  const isWholeSingleMonth =
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === 1 &&
    end.getDate() === endOfMonth(start).getDate();

  let prevStart: Date;
  let prevEnd: Date;
  let compareLabel: string;

  if (isWholeSingleMonth) {
    prevStart = startOfMonth(subMonths(start, 1));
    prevEnd = endOfMonth(prevStart);
    compareLabel = format(prevStart, 'MMM', { locale: localeId });
  } else {
    const spanDays = Math.max(0, differenceInCalendarDays(end, start));
    prevEnd = subDays(start, 1);
    prevStart = subDays(prevEnd, spanDays);
    compareLabel = `${format(prevStart, 'd MMM', { locale: localeId })} - ${format(prevEnd, 'd MMM', { locale: localeId })}`;
  }

  const periodRangeLabel =
    start.getFullYear() === end.getFullYear()
      ? `${format(start, 'd MMM', { locale: localeId })} - ${format(end, 'd MMM', { locale: localeId })}`
      : `${format(start, 'd MMM yyyy', { locale: localeId })} - ${format(end, 'd MMM yyyy', { locale: localeId })}`;

  const trendWindowStart = startOfMonth(subMonths(end, TREND_MONTH_COUNT - 1));
  const queryStart = prevStart < trendWindowStart ? prevStart : trendWindowStart;

  return {
    end,
    prevStart,
    prevEnd,
    trendWindowStart,
    queryFrom: format(queryStart, 'yyyy-MM-dd'),
    queryTo: format(end, 'yyyy-MM-dd'),
    periodRangeLabel,
    compareLabel,
  };
}

function CycleChartTooltip({ active, payload }: CycleTooltipProps) {
  const datum = payload?.[0]?.payload;
  if (!active || !datum) return null;

  return (
    <div className='min-w-[165px] max-w-[240px] rounded-xl border border-border bg-card px-3 py-2 text-xs shadow-lg'>
      <p className='truncate font-bold text-foreground'>{datum.fullLabel}</p>
      {datum.subLabel && (
        <p className='truncate text-[11px] text-secondary-foreground'>{datum.subLabel}</p>
      )}
      <div className='my-1.5 h-px bg-border/80' />
      {datum.avgDays == null ? (
        <p className='text-[11px] text-secondary-foreground'>Belum ada tiket closing</p>
      ) : (
        <div className='flex flex-col gap-1 text-[11px]'>
          <div className='flex items-center justify-between gap-3'>
            <span className='text-secondary-foreground'>
              {datum.subLabel ? 'Durasi:' : 'Rata-rata:'}
            </span>
            <strong className='font-bold text-foreground'>
              {datum.avgDays.toLocaleString('id-ID')} Hari
            </strong>
          </div>
          {!datum.subLabel && (
            <div className='flex items-center justify-between gap-3'>
              <span className='text-secondary-foreground'>Tiket closing:</span>
              <strong className='font-semibold text-foreground'>
                {datum.ticketCount.toLocaleString('id-ID')} tiket
              </strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function SalesClosingCycleChart({
  params,
  currentData,
  isLoading = false,
}: SalesClosingCycleChartProps) {
  const periodInfo = React.useMemo(
    () => resolvePeriodDates(params.from, params.to),
    [params.from, params.to],
  );

  const trendParams = React.useMemo<AnalyticsParams>(
    () => ({
      from: periodInfo.queryFrom,
      to: periodInfo.queryTo,
      id_user: params.id_user,
      id_squad: params.id_squad,
      tipe_outlet: params.tipe_outlet,
    }),
    [
      periodInfo.queryFrom,
      periodInfo.queryTo,
      params.id_user,
      params.id_squad,
      params.tipe_outlet,
    ],
  );

  const trendQuery = useSiklusPenjualanQuery(trendParams);
  const currentItems = currentData?.items;

  const { chartData, prevAvgDays, isFallbackMode } = React.useMemo(() => {
    const items: SiklusPenjualanItem[] = trendQuery.data?.items ?? [];
    const byMonth = new Map<string, number[]>();
    const prevDurations: number[] = [];

    const prevEndExclusive = addDays(periodInfo.prevEnd, 1);

    for (const item of items) {
      if (!item.tanggal_closing) continue;
      const closedAt = new Date(item.tanggal_closing);
      if (!isValid(closedAt)) continue;

      const durasi = toFiniteNumber(item.durasi_hari);
      const key = format(closedAt, 'yyyy-MM');
      const existing = byMonth.get(key) ?? [];
      existing.push(durasi);
      byMonth.set(key, existing);

      if (closedAt >= periodInfo.prevStart && closedAt < prevEndExclusive) {
        prevDurations.push(durasi);
      }
    }

    const months: CycleChartDatum[] = Array.from(
      { length: TREND_MONTH_COUNT },
      (_, idx) => {
        const monthDate = startOfMonth(
          subMonths(periodInfo.end, TREND_MONTH_COUNT - 1 - idx),
        );
        const monthKey = format(monthDate, 'yyyy-MM');
        const durations = byMonth.get(monthKey) ?? [];
        const avg =
          durations.length > 0
            ? round1(durations.reduce((sum, d) => sum + d, 0) / durations.length)
            : null;

        return {
          key: monthKey,
          label: format(monthDate, 'MMM', { locale: localeId }),
          fullLabel: format(monthDate, 'MMMM yyyy', { locale: localeId }),
          avgDays: avg,
          ticketCount: durations.length,
        };
      },
    );

    const prevAverage =
      prevDurations.length > 0
        ? round1(prevDurations.reduce((sum, d) => sum + d, 0) / prevDurations.length)
        : null;

    const monthsWithDataCount = months.filter((m) => m.avgDays !== null).length;
    if (monthsWithDataCount < 2) {
      const activeItems = currentItems?.length ? currentItems : items;
      const fallbackPoints = buildFallbackCyclePoints(activeItems);
      if (fallbackPoints.length > 0) {
        return {
          chartData: fallbackPoints,
          prevAvgDays: prevAverage,
          isFallbackMode: true,
        };
      }
    }

    return { chartData: months, prevAvgDays: prevAverage, isFallbackMode: false };
  }, [
    trendQuery.data?.items,
    currentItems,
    periodInfo.end,
    periodInfo.prevStart,
    periodInfo.prevEnd,
  ]);

  const currentAvg = currentData?.rata_rata_hari ?? null;
  const deltaDays =
    currentAvg !== null && prevAvgDays !== null
      ? round1(toFiniteNumber(currentAvg) - prevAvgDays)
      : null;

  const subtitle =
    prevAvgDays !== null
      ? `${periodInfo.periodRangeLabel} · dibanding ${periodInfo.compareLabel}`
      : isFallbackMode
        ? `${periodInfo.periodRangeLabel} · tren closing periode aktif`
        : periodInfo.periodRangeLabel;

  const hasChartPoints = chartData.some((d) => d.avgDays !== null);
  const loadingState = isLoading || trendQuery.isLoading;

  return (
    <SurfaceCard>
      <CardContent className='flex flex-col gap-3.5 p-4 lg:p-5'>
        <div className='flex flex-col gap-1'>
          <h2 className='text-sm sm:text-base font-semibold text-foreground'>
            Rata-rata waktu closing
          </h2>

          {loadingState ? (
            <Skeleton className='h-8 w-36 rounded-md' />
          ) : (
            <div className='flex flex-wrap items-baseline gap-2.5'>
              <span className='text-2xl sm:text-3xl font-bold tracking-tight text-foreground'>
                {currentAvg == null
                  ? '-'
                  : `${toFiniteNumber(currentAvg).toLocaleString('id-ID')} Hari`}
              </span>

              {deltaDays !== null && deltaDays !== 0 && (
                <span
                  className={cn(
                    'inline-flex items-center gap-1 text-xs sm:text-sm font-semibold',
                    deltaDays < 0 ? 'text-emerald-600' : 'text-rose-600',
                  )}
                >
                  <span aria-hidden='true'>{deltaDays < 0 ? '▼' : '▲'}</span>
                  <span>
                    {Math.abs(deltaDays).toLocaleString('id-ID')} Hari
                  </span>
                </span>
              )}
            </div>
          )}

          <p className='text-xs sm:text-sm text-secondary-foreground'>
            {subtitle}
          </p>
        </div>

        {loadingState ? (
          <Skeleton className='h-56 sm:h-64 w-full rounded-xl' />
        ) : !hasChartPoints ? (
          <EmptyState
            title='Belum ada data waktu closing'
            description='Belum ada tiket closing pada 6 bulan terakhir untuk filter ini.'
          />
        ) : (
          <div className='h-56 sm:h-64 w-full min-w-0'>
            <ResponsiveContainer width='100%' height='100%'>
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id='closingCycleFill' x1='0' y1='0' x2='0' y2='1'>
                    <stop offset='5%' stopColor='#4F46E5' stopOpacity={0.22} />
                    <stop offset='95%' stopColor='#4F46E5' stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray='3 3'
                  stroke='var(--border)'
                  opacity={0.7}
                />
                <XAxis
                  dataKey='label'
                  tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                  axisLine={{ stroke: 'var(--border)' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CycleChartTooltip />} />
                <Area
                  type='linear'
                  dataKey='avgDays'
                  stroke='#4F46E5'
                  strokeWidth={2}
                  fill='url(#closingCycleFill)'
                  connectNulls
                  dot={{
                    r: 4,
                    fill: '#ffffff',
                    stroke: '#4F46E5',
                    strokeWidth: 2,
                  }}
                  activeDot={{
                    r: 5,
                    fill: '#4F46E5',
                    stroke: '#ffffff',
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </SurfaceCard>
  );
}
