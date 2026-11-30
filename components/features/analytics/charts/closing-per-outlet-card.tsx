'use client';

import * as React from 'react';
import { ChevronRight } from 'lucide-react';
import { CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { SurfaceCard } from '@/components/ui/surface-card';
import { toFiniteNumber } from '@/lib/utils';
import type { LaporanOutletKunjunganClosingItem } from '@/types/analytics.types';
import {
  OutletRekapAllDrawer,
  type OutletRekapMode,
} from '../modals/outlet-rekap-all-drawer';
import { SegmentedTabs } from './segmented-tabs';

interface ClosingPerOutletCardProps {
  items: LaporanOutletKunjunganClosingItem[];
  isLoading?: boolean;
}

const MAX_VISIBLE_ITEMS = 5;

export function ClosingPerOutletCard({
  items,
  isLoading = false,
}: ClosingPerOutletCardProps) {
  const [mode, setMode] = React.useState<OutletRekapMode>('closing');
  const [allOpen, setAllOpen] = React.useState(false);

  const sortedItems = React.useMemo(() => {
    const filtered = items.filter((item) =>
      mode === 'closing'
        ? toFiniteNumber(item.total_tiket_closing) > 0
        : toFiniteNumber(item.total_kunjungan) > 0,
    );

    return filtered.sort((a, b) =>
      mode === 'closing'
        ? toFiniteNumber(b.total_tiket_closing) - toFiniteNumber(a.total_tiket_closing) ||
          toFiniteNumber(b.total_kunjungan) - toFiniteNumber(a.total_kunjungan)
        : toFiniteNumber(b.total_kunjungan) - toFiniteNumber(a.total_kunjungan) ||
          toFiniteNumber(b.total_tiket_closing) - toFiniteNumber(a.total_tiket_closing),
    );
  }, [items, mode]);

  const topItems = sortedItems.slice(0, MAX_VISIBLE_ITEMS);
  const maxValue = Math.max(
    ...sortedItems.map((item) =>
      mode === 'closing'
        ? toFiniteNumber(item.total_tiket_closing)
        : toFiniteNumber(item.total_kunjungan),
    ),
    1,
  );

  return (
    <SurfaceCard>
      <CardContent className='flex flex-col gap-4 p-4 lg:p-5'>
        <div className='flex items-start justify-between gap-2'>
          <div className='flex flex-col gap-0.5'>
            <h2 className='text-sm sm:text-base font-semibold text-foreground'>
              {mode === 'closing' ? 'Closing per Outlet' : 'Kunjungan per Outlet'}
            </h2>
            <p className='text-xs sm:text-sm text-secondary-foreground'>
              {mode === 'closing'
                ? 'Berdasarkan jumlah tiket closing'
                : 'Outlet paling sering dikunjungi'}
            </p>
          </div>
          {sortedItems.length > MAX_VISIBLE_ITEMS && (
            <button
              type='button'
              onClick={() => setAllOpen(true)}
              className='inline-flex items-center gap-0.5 text-xs font-semibold text-primary hover:underline shrink-0 cursor-pointer'
            >
              Lihat Semua <ChevronRight className='size-3.5' />
            </button>
          )}
        </div>

        <SegmentedTabs<OutletRekapMode>
          ariaLabel='Mode laporan per outlet'
          options={[
            { id: 'closing', label: 'Closing' },
            { id: 'kunjungan', label: 'Kunjungan' },
          ]}
          value={mode}
          onChange={setMode}
        />

        {isLoading ? (
          <div className='flex flex-col gap-3'>
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className='h-14 w-full rounded-xl' />
            ))}
          </div>
        ) : topItems.length === 0 ? (
          <EmptyState
            title={
              mode === 'closing'
                ? 'Belum ada closing per outlet'
                : 'Belum ada kunjungan ke outlet'
            }
          />
        ) : (
          <ul className='flex flex-col divide-y divide-border/70'>
            {topItems.map((item) => {
              const count =
                mode === 'closing'
                  ? toFiniteNumber(item.total_tiket_closing)
                  : toFiniteNumber(item.total_kunjungan);
              const pct = Math.min(100, Math.round((count / maxValue) * 100));
              const topSales =
                mode === 'closing'
                  ? item.sales_paling_banyak_closing
                    ? item.sales_paling_banyak_closing.nama_sales
                    : '-'
                  : item.sales_paling_sering_kunjung
                    ? `${item.sales_paling_sering_kunjung.nama_sales} (${toFiniteNumber(item.sales_paling_sering_kunjung.jumlah_kunjungan)}x)`
                    : '-';

              return (
                <li
                  key={item.id_pelanggan}
                  className='flex flex-col gap-2 py-3 first:pt-0 last:pb-0'
                >
                  <div className='flex items-center justify-between gap-3'>
                    <span className='truncate text-xs sm:text-sm font-semibold text-foreground'>
                      {item.nama_outlet}
                    </span>
                    <span className='shrink-0 text-xs sm:text-sm font-bold text-primary tabular-nums'>
                      {mode === 'closing'
                        ? count.toLocaleString('id-ID')
                        : `${count.toLocaleString('id-ID')}x`}
                    </span>
                  </div>

                  <div className='h-2 w-full overflow-hidden rounded-full bg-muted'>
                    <div
                      className='h-full rounded-full bg-primary transition-all duration-300'
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className='flex items-center justify-between gap-2 text-xs text-secondary-foreground'>
                    <span className='truncate'>Terbanyak: {topSales}</span>
                    {mode === 'closing' && (
                      <span className='shrink-0 text-[11px] text-muted-foreground'>
                        {toFiniteNumber(item.total_kunjungan).toLocaleString('id-ID')} kunjungan
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>

      <OutletRekapAllDrawer
        open={allOpen}
        onOpenChange={setAllOpen}
        mode={mode}
        items={sortedItems}
      />
    </SurfaceCard>
  );
}
