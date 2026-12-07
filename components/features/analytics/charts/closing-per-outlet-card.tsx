'use client';

import * as React from 'react';
import { ChevronRight } from 'lucide-react';
import { AppPagination } from '@/components/ui/app-pagination';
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

  // Breakdown per sales: gabungkan daftar_sales dari semua outlet.
  const salesRows = React.useMemo(() => {
    const map = new Map<
      string,
      { id_user: string; nama_sales: string; total: number; outlets: { nama: string; count: number }[] }
    >();
    for (const item of items) {
      for (const s of item.daftar_sales ?? []) {
        const count =
          mode === 'closing'
            ? toFiniteNumber(s.jumlah_tiket_closing)
            : toFiniteNumber(s.jumlah_kunjungan);
        if (count <= 0) continue;
        const cur = map.get(s.id_user) ?? {
          id_user: s.id_user,
          nama_sales: s.nama_sales,
          total: 0,
          outlets: [],
        };
        cur.total += count;
        cur.outlets.push({ nama: item.nama_outlet, count });
        map.set(s.id_user, cur);
      }
    }
    return [...map.values()]
      .map((r) => ({ ...r, outlets: r.outlets.sort((a, b) => b.count - a.count) }))
      .sort((a, b) => b.total - a.total || a.nama_sales.localeCompare(b.nama_sales));
  }, [items, mode]);

  const [page, setPage] = React.useState(1);
  React.useEffect(() => setPage(1), [mode, items]);

  const totalPages = Math.max(1, Math.ceil(salesRows.length / MAX_VISIBLE_ITEMS));
  const pageRows = salesRows.slice((page - 1) * MAX_VISIBLE_ITEMS, page * MAX_VISIBLE_ITEMS);
  const maxValue = Math.max(...salesRows.map((r) => r.total), 1);

  return (
    <SurfaceCard>
      <CardContent className='flex flex-col gap-4 p-4 lg:p-5'>
        <div className='flex items-start justify-between gap-2'>
          <div className='flex flex-col gap-0.5'>
            <h2 className='text-sm sm:text-base font-semibold text-foreground'>
              {mode === 'closing' ? 'Closing per Sales' : 'Kunjungan per Sales'}
            </h2>
            <p className='text-xs sm:text-sm text-secondary-foreground'>
              {mode === 'closing'
                ? 'Jumlah tiket closing tiap sales per outlet'
                : 'Jumlah kunjungan tiap sales per outlet'}
            </p>
          </div>
          {sortedItems.length > MAX_VISIBLE_ITEMS && (
            <button
              type='button'
              onClick={() => setAllOpen(true)}
              className='inline-flex items-center gap-0.5 text-xs font-semibold text-primary hover:underline shrink-0 cursor-pointer'
            >
              Rekap Outlet <ChevronRight className='size-3.5' />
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
        ) : pageRows.length === 0 ? (
          <EmptyState
            title={
              mode === 'closing'
                ? 'Belum ada closing per outlet'
                : 'Belum ada kunjungan ke outlet'
            }
          />
        ) : (
          <>
            <ul className='flex flex-col divide-y divide-border/70'>
              {pageRows.map((row) => {
                const pct = Math.min(100, Math.round((row.total / maxValue) * 100));
                const suffix = mode === 'closing' ? ' closing' : 'x';

                return (
                  <li key={row.id_user} className='flex flex-col gap-2 py-3 first:pt-0 last:pb-0'>
                    <div className='flex items-center justify-between gap-3'>
                      <span className='truncate text-xs sm:text-sm font-semibold text-foreground'>
                        {row.nama_sales}
                      </span>
                      <span className='shrink-0 text-xs sm:text-sm font-bold text-primary tabular-nums'>
                        {row.total.toLocaleString('id-ID')}
                        {suffix}
                      </span>
                    </div>

                    <div className='h-2 w-full overflow-hidden rounded-full bg-muted'>
                      <div
                        className='h-full rounded-full bg-primary transition-all duration-300'
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <p className='text-xs text-secondary-foreground line-clamp-2'>
                      {row.outlets
                        .map((o) => `${o.nama} (${o.count.toLocaleString('id-ID')}${suffix})`)
                        .join(' · ')}
                    </p>
                  </li>
                );
              })}
            </ul>
            <AppPagination
              page={page}
              totalPages={totalPages}
              total={salesRows.length}
              limit={MAX_VISIBLE_ITEMS}
              onPageChange={setPage}
              className='pt-1 pb-0'
            />
          </>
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
