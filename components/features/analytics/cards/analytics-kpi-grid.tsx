'use client';

import * as React from 'react';
import { Footprints, Percent, Timer } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn, toFiniteNumber } from '@/lib/utils';

interface AnalyticsKpiGridProps {
  variant: 'dashboard' | 'rekap';
  totalKunjungan: number | string | null | undefined;
  avgCycleDays: number | string | null | undefined;
  roiPersen?: number | string | null | undefined;
  showRoi?: boolean;
  isLoading?: boolean;
  className?: string;
}

interface KpiItem {
  label: string;
  value: string;
  icon: React.ReactNode;
  iconBgClass: string;
}

export function AnalyticsKpiGrid({
  variant,
  totalKunjungan,
  avgCycleDays,
  roiPersen,
  showRoi = false,
  isLoading = false,
  className,
}: AnalyticsKpiGridProps) {
  const isShowingRoi = variant === 'dashboard' && showRoi;
  const items: KpiItem[] = [
    {
      label: 'Total Kunjungan',
      value: toFiniteNumber(totalKunjungan).toLocaleString('id-ID'),
      icon: <Footprints className='size-4 sm:size-5 text-amber-600' />,
      iconBgClass: 'bg-amber-50',
    },
    {
      label: 'Rata-rata siklus',
      value:
        avgCycleDays == null
          ? '-'
          : `${toFiniteNumber(avgCycleDays).toLocaleString('id-ID')} hari`,
      icon: <Timer className='size-4 sm:size-5 text-orange-500' />,
      iconBgClass: 'bg-orange-50',
    },
  ];

  if (isShowingRoi) {
    items.push({
      label: 'Return on Investment tim',
      value:
        roiPersen == null
          ? '-'
          : `${toFiniteNumber(roiPersen).toLocaleString('id-ID')}%`,
      icon: <Percent className='size-4 sm:size-5 text-amber-600' />,
      iconBgClass: 'bg-amber-50',
    });
  }

  return (
    <div
      className={cn(
        'grid gap-3 sm:gap-4',
        isShowingRoi ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2',
        className,
      )}
    >
      {items.map((item, idx) => (
        <Card
          key={item.label}
          className={cn(
            'h-full rounded-2xl border border-border bg-card py-0 shadow-2xs ring-0',
            isShowingRoi && idx === 2 && 'col-span-2 sm:col-span-1',
          )}
        >
          <CardContent className='flex h-full flex-col justify-between gap-2 p-3.5 sm:p-4'>
            <span
              className={cn(
                'flex size-8 sm:size-10 items-center justify-center rounded-xl shrink-0',
                item.iconBgClass,
              )}
            >
              {item.icon}
            </span>
            {isLoading ? (
              <Skeleton className='h-6 w-20 rounded-md' />
            ) : (
              <span className='text-lg sm:text-xl font-bold tracking-tight text-foreground truncate'>
                {item.value}
              </span>
            )}
            <span className='text-xs sm:text-sm text-secondary-foreground truncate'>
              {item.label}
            </span>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
