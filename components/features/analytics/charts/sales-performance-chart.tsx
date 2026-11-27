'use client';

import * as React from 'react';
import { Inbox } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { SurfaceCard } from '@/components/ui/surface-card';
import { CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useIsMobile } from '@/hooks/use-mobile';
import { formatFullRupiah, toFiniteNumber } from '@/lib/utils';
import type { PerformaSalesItem } from '@/types/analytics.types';
import { SegmentedTabs } from './segmented-tabs';

type ChartMode = 'vertical' | 'horizontal';

interface SalesPerformanceChartProps {
  variant: 'dashboard' | 'rekap';
  items: PerformaSalesItem[];
  isLoading?: boolean;
  onResetFilter?: () => void;
}

interface SalesChartDatum {
  nama: string;
  shortName: string;
  revenueJt: number;
  revenueRaw: number;
  kunjungan: number;
  closing: number;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: SalesChartDatum }>;
}

function SalesChartTooltip({ active, payload }: ChartTooltipProps) {
  const datum = payload?.[0]?.payload;
  if (!active || !datum) return null;

  return (
    <div className='min-w-[190px] rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs shadow-lg'>
      <p className='font-bold text-foreground'>{datum.nama}</p>
      <div className='my-1.5 h-px bg-border/80' />
      <div className='flex flex-col gap-1 text-[11px]'>
        <div className='flex items-center gap-2'>
          <span
            className='size-2.5 shrink-0 rounded-full'
            style={{ backgroundColor: 'var(--primary-default)' }}
          />
          <span className='text-secondary-foreground'>Revenue:</span>
          <strong className='font-bold text-foreground'>
            {formatFullRupiah(datum.revenueRaw)}
          </strong>
        </div>
        <div className='flex items-center gap-2'>
          <span
            className='size-2.5 shrink-0 rounded-full'
            style={{ backgroundColor: 'var(--color-kanban-orange)' }}
          />
          <span className='text-secondary-foreground'>Kunjungan:</span>
          <strong className='font-bold text-foreground'>
            {datum.kunjungan.toLocaleString('id-ID')}
          </strong>
        </div>
        <div className='flex items-center gap-2'>
          <span
            className='size-2.5 shrink-0 rounded-full'
            style={{ backgroundColor: 'var(--accent-default)' }}
          />
          <span className='text-secondary-foreground'>Closing:</span>
          <strong className='font-bold text-foreground'>
            {datum.closing.toLocaleString('id-ID')}
          </strong>
        </div>
      </div>
    </div>
  );
}

export function SalesPerformanceChart({
  variant,
  items,
  isLoading = false,
  onResetFilter,
}: SalesPerformanceChartProps) {
  const isMobile = useIsMobile();
  const [mode, setMode] = React.useState<ChartMode>('vertical');

  const chartData: SalesChartDatum[] = React.useMemo(
    () =>
      items.map((s) => {
        const rev = toFiniteNumber(s.revenue);
        const firstWord = s.nama.trim().split(/\s+/)[0] || s.nama;
        return {
          nama: s.nama,
          shortName: firstWord.length > 10 ? `${firstWord.slice(0, 9)}…` : firstWord,
          revenueJt: Math.round((rev / 1_000_000) * 10) / 10,
          revenueRaw: rev,
          kunjungan: toFiniteNumber(s.jumlah_kunjungan),
          closing: toFiniteNumber(s.jumlah_tiket_won),
        };
      }),
    [items],
  );

  const hasData = chartData.some(
    (d) => d.revenueRaw > 0 || d.kunjungan > 0 || d.closing > 0,
  );

  const title =
    variant === 'dashboard' ? 'Performa Sales' : 'Performa Sales';

  const { revenueDomainMax, countDomainMax } = React.useMemo(() => {
    const maxRev = Math.max(...chartData.map((d) => d.revenueJt), 0);
    const maxCnt = Math.max(
      ...chartData.map((d) => Math.max(d.kunjungan, d.closing)),
      0,
    );
    const revMax = maxRev > 0 ? Math.ceil(maxRev / 50) * 50 : 100;
    const cntMax = maxCnt > 4 ? Math.ceil(maxCnt / 4) * 4 : 4;
    return { revenueDomainMax: revMax, countDomainMax: cntMax };
  }, [chartData]);

  const mobileChartHeight = 248;
  const mobileScrollWidth = Math.max(chartData.length * 56, 260);
  const horizontalHeight = Math.max(chartData.length * 62, 240);

  return (
    <SurfaceCard>
      <CardContent className='flex flex-col gap-4 p-4 lg:p-5'>
        <div className='flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between'>
          <h2 className='text-sm sm:text-base font-semibold text-foreground'>{title}</h2>

          <SegmentedTabs
            ariaLabel='Mode tampilan grafik performa sales'
            options={[
              { id: 'vertical', label: 'Bar Chart' },
              { id: 'horizontal', label: 'Horizontal' },
            ]}
            value={mode}
            onChange={setMode}
          />
        </div>

        {isLoading ? (
          <Skeleton className='h-64 w-full rounded-xl' />
        ) : !hasData ? (
          <div className='flex flex-col items-center justify-center gap-3 py-10 text-center'>
            <span className='flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary'>
              <Inbox className='size-6' />
            </span>
            <div className='flex flex-col gap-1'>
              <p className='text-sm font-bold text-foreground'>Belum ada data</p>
              <p className='max-w-xs text-xs text-secondary-foreground'>
                Coba ubah periode atau reset filter untuk melihat rekap penjualan.
              </p>
            </div>
            {onResetFilter && (
              <Button
                type='button'
                variant='outline'
                onClick={onResetFilter}
                className='h-9 rounded-xl border-primary/40 px-4 text-xs font-semibold text-primary hover:bg-primary/5 cursor-pointer'
              >
                Reset filter
              </Button>
            )}
          </div>
        ) : mode === 'vertical' ? (
          isMobile ? (
            <div className='flex w-full min-w-0 flex-col gap-2'>
              <div className='flex w-full min-w-0 items-stretch'>
                <div className='w-[46px] shrink-0'>
                  <BarChart
                    width={46}
                    height={mobileChartHeight}
                    data={chartData}
                    margin={{ top: 10, right: 0, left: 0, bottom: 4 }}
                  >
                    <XAxis
                      dataKey='shortName'
                      height={24}
                      tick={false}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId='revenue'
                      width={44}
                      domain={[0, revenueDomainMax]}
                      tickFormatter={(val) => `${val}jt`}
                      tick={{ fontSize: 10, fill: 'var(--secondary-foreground)' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Bar
                      yAxisId='revenue'
                      dataKey='revenueJt'
                      fill='transparent'
                      barSize={0}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </div>

                <div className='no-scrollbar flex-1 min-w-0 overflow-x-auto'>
                  <div style={{ width: mobileScrollWidth, height: mobileChartHeight }}>
                    <ResponsiveContainer width='100%' height='100%'>
                      <BarChart
                        data={chartData}
                        barGap={3}
                        margin={{ top: 10, right: 8, left: 8, bottom: 4 }}
                      >
                        <CartesianGrid strokeDasharray='3 3' stroke='var(--border)' vertical={false} />
                        <XAxis
                          dataKey='shortName'
                          interval={0}
                          height={24}
                          tick={{ fontSize: 11, fill: 'var(--secondary-foreground)' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis yAxisId='revenue' hide domain={[0, revenueDomainMax]} />
                        <YAxis yAxisId='count' hide domain={[0, countDomainMax]} />
                        <Tooltip
                          content={<SalesChartTooltip />}
                          wrapperStyle={{ zIndex: 50 }}
                          cursor={{ fill: 'var(--muted)', opacity: 0.45 }}
                        />
                        <Bar
                          yAxisId='revenue'
                          dataKey='revenueJt'
                          name='Revenue (jt)'
                          fill='var(--primary-default)'
                          radius={[3, 3, 0, 0]}
                          barSize={10}
                        />
                        <Bar
                          yAxisId='count'
                          dataKey='kunjungan'
                          name='Kunjungan'
                          fill='var(--color-kanban-orange)'
                          radius={[3, 3, 0, 0]}
                          barSize={8}
                        />
                        <Bar
                          yAxisId='count'
                          dataKey='closing'
                          name='Closing'
                          fill='var(--accent-default)'
                          radius={[3, 3, 0, 0]}
                          barSize={8}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className='w-6 shrink-0'>
                  <BarChart
                    width={24}
                    height={mobileChartHeight}
                    data={chartData}
                    margin={{ top: 10, right: 0, left: 0, bottom: 4 }}
                  >
                    <XAxis
                      dataKey='shortName'
                      height={24}
                      tick={false}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId='count'
                      width={22}
                      orientation='right'
                      domain={[0, countDomainMax]}
                      allowDecimals={false}
                      tick={{ fontSize: 10, fill: 'var(--secondary-foreground)' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Bar
                      yAxisId='count'
                      dataKey='kunjungan'
                      fill='transparent'
                      barSize={0}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </div>
              </div>

              <div className='flex flex-wrap items-center justify-center gap-4 pt-1 text-[11px]'>
                <span className='flex items-center gap-1.5 text-foreground'>
                  <span
                    className='size-2 rounded-full shrink-0'
                    style={{ backgroundColor: 'var(--primary-default)' }}
                  />
                  Revenue (jt)
                </span>
                <span className='flex items-center gap-1.5 text-foreground'>
                  <span
                    className='size-2 rounded-full shrink-0'
                    style={{ backgroundColor: 'var(--color-kanban-orange)' }}
                  />
                  Kunjungan
                </span>
                <span className='flex items-center gap-1.5 text-foreground'>
                  <span
                    className='size-2 rounded-full shrink-0'
                    style={{ backgroundColor: 'var(--accent-default)' }}
                  />
                  Closing
                </span>
              </div>
            </div>
          ) : (
            <div className='h-72 w-full min-w-0'>
              <ResponsiveContainer width='100%' height='100%'>
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: -8, left: -12, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray='3 3' stroke='var(--border)' vertical={false} />
                  <XAxis
                    dataKey='shortName'
                    interval={0}
                    tick={{ fontSize: 11, fill: 'var(--secondary-foreground)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId='revenue'
                    domain={[0, revenueDomainMax]}
                    tickFormatter={(val) => `${val}jt`}
                    tick={{ fontSize: 11, fill: 'var(--secondary-foreground)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId='count'
                    orientation='right'
                    domain={[0, countDomainMax]}
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: 'var(--secondary-foreground)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={<SalesChartTooltip />}
                    wrapperStyle={{ zIndex: 50 }}
                    cursor={{ fill: 'var(--muted)', opacity: 0.45 }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
                    iconType='circle'
                    iconSize={8}
                  />
                  <Bar
                    yAxisId='revenue'
                    dataKey='revenueJt'
                    name='Revenue (jt)'
                    fill='var(--primary-default)'
                    radius={[4, 4, 0, 0]}
                    maxBarSize={22}
                  />
                  <Bar
                    yAxisId='count'
                    dataKey='kunjungan'
                    name='Kunjungan'
                    fill='var(--color-kanban-orange)'
                    radius={[4, 4, 0, 0]}
                    maxBarSize={16}
                  />
                  <Bar
                    yAxisId='count'
                    dataKey='closing'
                    name='Closing'
                    fill='var(--accent-default)'
                    radius={[4, 4, 0, 0]}
                    maxBarSize={16}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )
        ) : (
          <div className='w-full min-w-0' style={{ height: horizontalHeight }}>
            <ResponsiveContainer width='100%' height='100%'>
              <BarChart
                data={chartData}
                layout='vertical'
                margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray='3 3' stroke='var(--border)' horizontal={false} />
                <XAxis
                  xAxisId='revenue'
                  type='number'
                  tickFormatter={(val) => `${val}jt`}
                  tick={{ fontSize: 11, fill: 'var(--secondary-foreground)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <XAxis
                  xAxisId='count'
                  type='number'
                  orientation='top'
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: 'var(--secondary-foreground)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type='category'
                  dataKey='shortName'
                  width={74}
                  tick={{ fontSize: 11, fill: 'var(--foreground)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={<SalesChartTooltip />}
                  wrapperStyle={{ zIndex: 50 }}
                  cursor={{ fill: 'var(--muted)', opacity: 0.45 }}
                />
                <Legend
                  wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
                  iconType='circle'
                  iconSize={8}
                />
                <Bar
                  xAxisId='revenue'
                  dataKey='revenueJt'
                  name='Revenue (jt)'
                  fill='var(--primary-default)'
                  barSize={8}
                  radius={[0, 4, 4, 0]}
                />
                <Bar
                  xAxisId='count'
                  dataKey='kunjungan'
                  name='Kunjungan'
                  fill='var(--color-kanban-orange)'
                  barSize={8}
                  radius={[0, 4, 4, 0]}
                />
                <Bar
                  xAxisId='count'
                  dataKey='closing'
                  name='Closing'
                  fill='var(--accent-default)'
                  barSize={8}
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </SurfaceCard>
  );
}
